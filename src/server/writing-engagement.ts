import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { FEEDBACK_CATEGORIES, type FeedbackCategory } from "@/content/writing";
import { cleanEnvValue } from "@/lib/article-views.server";
import { DEFAULT_RECIPIENT_EMAIL } from "@/lib/inquiry-email";
import {
  sendFeedbackEmailViaResend,
  sendNewsletterEmailViaResend,
  sendWelcomeEmailViaResend,
  type NewsletterPayload,
  type ReaderFeedbackPayload,
} from "@/lib/writing-engagement-email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EngagementResponse {
  success: boolean;
  deliveredViaEmail: boolean;
  savedToDatabase: boolean;
}

function getDeliveryEnv() {
  const env = process.env;
  const resendApiKey = cleanEnvValue(env["RESEND_API_KEY"]) || undefined;
  const resendFrom = cleanEnvValue(env["RESEND_FROM_EMAIL"]) || undefined;
  const recipientEmail = cleanEnvValue(env["CONTACT_TO_EMAIL"]) || DEFAULT_RECIPIENT_EMAIL;

  const supabaseUrl = cleanEnvValue(env["SUPABASE_URL"] || env["VITE_SUPABASE_URL"]) || undefined;
  const supabaseKey =
    cleanEnvValue(
      env["SUPABASE_SERVICE_ROLE_KEY"] ||
        env["SUPABASE_PUBLISHABLE_KEY"] ||
        env["VITE_SUPABASE_PUBLISHABLE_KEY"],
    ) || undefined;

  return {
    resendApiKey,
    resendFrom,
    recipientEmail,
    supabaseUrl,
    supabaseKey,
  };
}

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator((data: unknown): NewsletterPayload => {
    if (!data || typeof data !== "object") {
      throw new Error("Invalid subscription request.");
    }
    const { email, source, articleTitle } = data as Record<string, unknown>;
    const cleanEmail = typeof email === "string" ? email.trim().slice(0, 150) : "";
    if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }

    return {
      email: cleanEmail,
      source: typeof source === "string" ? source.trim().slice(0, 100) : undefined,
      articleTitle:
        typeof articleTitle === "string" ? articleTitle.trim().slice(0, 200) : undefined,
    };
  })
  .handler(async ({ data }): Promise<EngagementResponse> => {
    const { resendApiKey, resendFrom, recipientEmail, supabaseUrl, supabaseKey } =
      getDeliveryEnv();
    const submittedAt = new Date().toISOString();
    const { randomBytes } = await import("node:crypto");
    const unsubscribeToken = randomBytes(24).toString("hex");
    const unsubscribeUrl = `https://www.sulemalik.com/api/public/unsubscribe?token=${unsubscribeToken}`;

    const hasResend = Boolean(resendApiKey);
    const hasSupabase = Boolean(supabaseUrl && supabaseKey);

    let deliveredViaEmail = false;
    let savedToDatabase = false;
    const tasks: Array<Promise<void>> = [];

    if (hasResend && resendApiKey) {
      tasks.push(
        sendNewsletterEmailViaResend(data, {
          apiKey: resendApiKey,
          from: resendFrom,
          to: recipientEmail,
          submittedAt,
        })
          .then(() => {
            deliveredViaEmail = true;
          })
          .catch((err) => {
            console.error("[WritingNewsletter] Owner notification failed:", err);
          }),
      );

      // Best-effort welcome email to subscriber; do not fail signup if domain verification is pending.
      tasks.push(
        sendWelcomeEmailViaResend(
          { email: data.email, unsubscribeUrl },
          { apiKey: resendApiKey, from: resendFrom },
        )
          .then(() => {})
          .catch((err) => {
            console.warn("[WritingNewsletter] Welcome email skipped:", err);
          }),
      );
    }

    if (hasSupabase && supabaseUrl && supabaseKey) {
      tasks.push(
        (async () => {
          try {
            const supabase = createClient(supabaseUrl, supabaseKey, {
              auth: { persistSession: false },
            });
            const { error } = await supabase.from("newsletter_subscribers").upsert(
              [
                {
                  email: data.email.toLowerCase(),
                  status: "active",
                  unsubscribe_token: unsubscribeToken,
                  source: data.source || "writing_index",
                  article_title: data.articleTitle || null,
                  subscribed_at: submittedAt,
                  unsubscribed_at: null,
                },
              ],
              { onConflict: "email" },
            );
            if (error) {
              console.warn("[WritingNewsletter] Supabase upsert note:", error.message);
            } else {
              savedToDatabase = true;
            }
          } catch (err) {
            console.error("[WritingNewsletter] Supabase error:", err);
          }
        })(),
      );
    }

    await Promise.all(tasks);

    if ((hasResend || hasSupabase) && !deliveredViaEmail && !savedToDatabase) {
      throw new Error("Could not save your subscription right now. Please try again.");
    }

    return {
      success: true,
      deliveredViaEmail,
      savedToDatabase,
    };
  });

export const submitReaderFeedback = createServerFn({ method: "POST" })
  .validator((data: unknown): ReaderFeedbackPayload => {
    if (!data || typeof data !== "object") {
      throw new Error("Invalid feedback request.");
    }
    const { category, message, email, articleSlug, articleTitle } = data as Record<
      string,
      unknown
    >;

    const validCategory: FeedbackCategory =
      typeof category === "string" &&
      (FEEDBACK_CATEGORIES as readonly string[]).includes(category)
        ? (category as FeedbackCategory)
        : "Feedback";

    const cleanMessage = typeof message === "string" ? message.trim().slice(0, 1500) : "";
    if (cleanMessage.length < 3) {
      throw new Error("Please write a short note before sending feedback.");
    }

    const cleanEmail = typeof email === "string" ? email.trim().slice(0, 150) : "";
    if (cleanEmail && !EMAIL_RE.test(cleanEmail)) {
      throw new Error("Please enter a valid email address or leave it blank.");
    }

    return {
      category: validCategory,
      message: cleanMessage,
      email: cleanEmail || undefined,
      articleSlug: typeof articleSlug === "string" ? articleSlug.trim().slice(0, 120) : undefined,
      articleTitle:
        typeof articleTitle === "string" ? articleTitle.trim().slice(0, 200) : undefined,
    };
  })
  .handler(async ({ data }): Promise<EngagementResponse> => {
    const { resendApiKey, resendFrom, recipientEmail, supabaseUrl, supabaseKey } =
      getDeliveryEnv();
    const submittedAt = new Date().toISOString();

    const hasResend = Boolean(resendApiKey);
    const hasSupabase = Boolean(supabaseUrl && supabaseKey);

    let deliveredViaEmail = false;
    let savedToDatabase = false;
    const tasks: Array<Promise<void>> = [];

    if (hasResend && resendApiKey) {
      tasks.push(
        sendFeedbackEmailViaResend(data, {
          apiKey: resendApiKey,
          from: resendFrom,
          to: recipientEmail,
          submittedAt,
        })
          .then(() => {
            deliveredViaEmail = true;
          })
          .catch((err) => {
            console.error("[ReaderFeedback] Resend delivery failed:", err);
          }),
      );
    }

    if (hasSupabase && supabaseUrl && supabaseKey) {
      tasks.push(
        (async () => {
          try {
            const supabase = createClient(supabaseUrl, supabaseKey, {
              auth: { persistSession: false },
            });
            const { error } = await supabase.from("reader_feedback").insert([
              {
                category: data.category,
                message: data.message,
                email: data.email || null,
                article_slug: data.articleSlug || null,
                article_title: data.articleTitle || null,
                created_at: submittedAt,
              },
            ]);
            if (error) {
              console.warn("[ReaderFeedback] Supabase insert note:", error.message);
            } else {
              savedToDatabase = true;
            }
          } catch (err) {
            console.error("[ReaderFeedback] Supabase error:", err);
          }
        })(),
      );
    }

    await Promise.all(tasks);

    if ((hasResend || hasSupabase) && !deliveredViaEmail && !savedToDatabase) {
      throw new Error("Could not send feedback right now. Please try again.");
    }

    return {
      success: true,
      deliveredViaEmail,
      savedToDatabase,
    };
  });
