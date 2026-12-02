import {
  DEFAULT_FROM_EMAIL,
  DEFAULT_RECIPIENT_EMAIL,
  RESEND_API_URL,
  escapeHtml,
} from "@/lib/inquiry-email";
import type { FeedbackCategory } from "@/content/writing";

export interface NewsletterPayload {
  email: string;
  source?: string | undefined;
  articleTitle?: string | undefined;
}

export interface ReaderFeedbackPayload {
  category: FeedbackCategory;
  message: string;
  email?: string | undefined;
  articleSlug?: string | undefined;
  articleTitle?: string | undefined;
}

export interface WelcomeEmailPayload {
  email: string;
  unsubscribeUrl: string;
}

export interface NewArticleEmailPayload {
  title: string;
  slug: string;
  excerpt?: string | undefined;
  topic?: string | undefined;
  readingTime?: string | undefined;
  imageUrl?: string | undefined;
  unsubscribeUrl: string;
  toEmail: string;
}

export function buildNewsletterEmail(
  data: NewsletterPayload,
  options?: {
    from?: string | undefined;
    to?: string | undefined;
    submittedAt?: string | undefined;
  },
) {
  const from = options?.from?.trim() || DEFAULT_FROM_EMAIL;
  const to = options?.to?.trim() || DEFAULT_RECIPIENT_EMAIL;
  const submittedAt = options?.submittedAt || new Date().toISOString();
  const cleanEmail = data.email.replace(/[\r\n]/g, "").trim();
  const subject = `New newsletter subscriber: ${cleanEmail}`;
  const sourceLabel = data.source || "writing_index";

  const textLines = [
    "SULE MALIK — New Newsletter Subscriber (www.sulemalik.com)",
    "=========================================================",
    "",
    `Subscriber: ${cleanEmail}`,
    `Source: ${sourceLabel}`,
    ...(data.articleTitle ? [`Article: ${data.articleTitle}`] : []),
    `Subscribed at: ${submittedAt}`,
  ];

  const safeEmail = escapeHtml(cleanEmail);
  const safeSource = escapeHtml(sourceLabel);
  const safeArticle = data.articleTitle ? escapeHtml(data.articleTitle) : "";
  const safeTime = escapeHtml(submittedAt);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f4ef">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background-color:#ffffff;border:1px solid #e6e3da;border-radius:14px;overflow:hidden;border-collapse:collapse;">
            <tr>
              <td style="height:4px;background-color:#2563eb;font-size:4px;line-height:4px;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#2563eb;font-weight:700;">Newsletter</p>
                <h1 style="margin:0 0 14px;font-size:20px;font-weight:600;color:#111827;">New subscriber</h1>
                <p style="margin:0 0 8px;font-size:14px;color:#374151;"><strong>Email:</strong> ${safeEmail}</p>
                <p style="margin:0 0 8px;font-size:14px;color:#374151;"><strong>Source:</strong> ${safeSource}</p>
                ${safeArticle ? `<p style="margin:0 0 8px;font-size:14px;color:#374151;"><strong>Article:</strong> ${safeArticle}</p>` : ""}
                <p style="margin:12px 0 0;font-size:12px;color:#71717a;">Submitted ${safeTime}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from,
    to: [to],
    reply_to: cleanEmail,
    subject,
    html,
    text: textLines.join("\n"),
  };
}

export function buildFeedbackEmail(
  data: ReaderFeedbackPayload,
  options?: {
    from?: string | undefined;
    to?: string | undefined;
    submittedAt?: string | undefined;
  },
) {
  const from = options?.from?.trim() || DEFAULT_FROM_EMAIL;
  const to = options?.to?.trim() || DEFAULT_RECIPIENT_EMAIL;
  const submittedAt = options?.submittedAt || new Date().toISOString();
  const cleanReplyEmail = data.email ? data.email.replace(/[\r\n]/g, "").trim() : undefined;
  const subject = data.articleTitle
    ? `Writing feedback (${data.category}) — ${data.articleTitle}`
    : `Writing feedback (${data.category})`;

  const textLines = [
    "SULE MALIK — Reader Feedback (www.sulemalik.com)",
    "================================================",
    "",
    `Category: ${data.category}`,
    ...(data.articleTitle ? [`Article: ${data.articleTitle}`] : []),
    ...(data.articleSlug ? [`Slug: /writing/${data.articleSlug}`] : []),
    ...(cleanReplyEmail ? [`Reply email: ${cleanReplyEmail}`] : []),
    `Submitted at: ${submittedAt}`,
    "",
    "Message:",
    data.message,
  ];

  const safeCategory = escapeHtml(data.category);
  const safeArticle = data.articleTitle ? escapeHtml(data.articleTitle) : "";
  const safeSlug = data.articleSlug ? escapeHtml(data.articleSlug) : "";
  const safeEmail = cleanReplyEmail ? escapeHtml(cleanReplyEmail) : "";
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br />");
  const safeTime = escapeHtml(submittedAt);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f4ef">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background-color:#ffffff;border:1px solid #e6e3da;border-radius:14px;overflow:hidden;border-collapse:collapse;">
            <tr>
              <td style="height:4px;background-color:#2563eb;font-size:4px;line-height:4px;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#2563eb;font-weight:700;">Reader Feedback</p>
                <h1 style="margin:0 0 14px;font-size:20px;font-weight:600;color:#111827;">${safeCategory}${safeArticle ? ` — ${safeArticle}` : ""}</h1>
                ${safeSlug ? `<p style="margin:0 0 8px;font-size:13px;color:#52525b;"><strong>Page:</strong> /writing/${safeSlug}</p>` : ""}
                ${safeEmail ? `<p style="margin:0 0 12px;font-size:13px;color:#52525b;"><strong>Reply email:</strong> ${safeEmail}</p>` : ""}
                <div style="margin:14px 0;padding:14px 16px;background-color:#faf9f5;border:1px solid #ece9df;border-radius:10px;font-size:14px;line-height:1.65;color:#1f2937;">
                  ${safeMessage}
                </div>
                <p style="margin:12px 0 0;font-size:12px;color:#71717a;">Submitted ${safeTime}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from,
    to: [to],
    ...(cleanReplyEmail ? { reply_to: cleanReplyEmail } : {}),
    subject,
    html,
    text: textLines.join("\n"),
  };
}

export function buildWelcomeEmail(
  data: WelcomeEmailPayload,
  options?: {
    from?: string | undefined;
  },
) {
  const from = options?.from?.trim() || DEFAULT_FROM_EMAIL;
  const cleanEmail = data.email.replace(/[\r\n]/g, "").trim();
  const safeUnsubscribeUrl = escapeHtml(data.unsubscribeUrl);
  const subject = "Welcome to Sule Malik's writing notes";

  const text = [
    "Thanks for subscribing to Sule Malik's essays (https://www.sulemalik.com/writing).",
    "",
    "You'll receive an email whenever a new article on frontend architecture, usability, or product engineering is published.",
    "",
    `Browse existing essays: https://www.sulemalik.com/writing`,
    `Unsubscribe anytime: ${data.unsubscribeUrl}`,
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f4ef">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background-color:#ffffff;border:1px solid #e6e3da;border-radius:14px;overflow:hidden;border-collapse:collapse;">
            <tr>
              <td style="height:4px;background-color:#2563eb;font-size:4px;line-height:4px;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#2563eb;font-weight:700;">Sule Malik &middot; Writing</p>
                <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#111827;">You're subscribed.</h1>
                <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#374151;">
                  Thanks for subscribing. Whenever I publish a new essay on frontend architecture, usability, mobile craft, or product engineering, I'll send it straight to your inbox.
                </p>
                <p style="margin:20px 0 0;">
                  <a href="https://www.sulemalik.com/writing" style="display:inline-block;padding:11px 22px;background-color:#111827;color:#ffffff;font-size:14px;font-weight:600;border-radius:999px;text-decoration:none;">
                    Browse all essays
                  </a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;border-top:1px solid #f1efe8;font-size:12px;color:#71717a;">
                You're receiving this because you subscribed at sulemalik.com.
                <a href="${safeUnsubscribeUrl}" style="color:#52525b;text-decoration:underline;">Unsubscribe</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from,
    to: [cleanEmail],
    reply_to: DEFAULT_RECIPIENT_EMAIL,
    subject,
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${data.unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

export function buildNewArticleEmail(
  data: NewArticleEmailPayload,
  options?: {
    from?: string | undefined;
  },
) {
  const from = options?.from?.trim() || DEFAULT_FROM_EMAIL;
  const cleanEmail = data.toEmail.replace(/[\r\n]/g, "").trim();
  const articleUrl = `https://www.sulemalik.com/writing/${encodeURIComponent(data.slug)}`;
  const subject = `New essay: ${data.title}`;

  const metaParts = [data.topic, data.readingTime ? `${data.readingTime} read` : undefined].filter(
    Boolean,
  );
  const metaLine = metaParts.join(" · ");

  const textLines = [
    `New essay from Sule Malik: ${data.title}`,
    ...(metaLine ? [metaLine] : []),
    "",
    ...(data.excerpt ? [data.excerpt, ""] : []),
    `Read the full essay: ${articleUrl}`,
    "",
    `Unsubscribe anytime: ${data.unsubscribeUrl}`,
  ];

  const safeTitle = escapeHtml(data.title);
  const safeExcerpt = data.excerpt ? escapeHtml(data.excerpt) : "";
  const safeMeta = metaLine ? escapeHtml(metaLine) : "";
  const safeArticleUrl = escapeHtml(articleUrl);
  const safeUnsubscribeUrl = escapeHtml(data.unsubscribeUrl);
  const safeImageUrl = data.imageUrl && data.imageUrl.startsWith("https://")
    ? escapeHtml(data.imageUrl)
    : "";

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f5f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f4ef">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" align="center" width="580" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:580px;background-color:#ffffff;border:1px solid #e6e3da;border-radius:16px;overflow:hidden;border-collapse:collapse;">
            <tr>
              <td style="height:4px;background-color:#2563eb;font-size:4px;line-height:4px;">&nbsp;</td>
            </tr>
            ${
              safeImageUrl
                ? `<tr>
                    <td>
                      <img src="${safeImageUrl}" alt="${safeTitle}" width="580" style="display:block;width:100%;max-height:280px;object-fit:cover;border-bottom:1px solid #f1efe8;" />
                    </td>
                  </tr>`
                : ""
            }
            <tr>
              <td style="padding:28px 32px;">
                ${safeMeta ? `<p style="margin:0 0 8px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#2563eb;font-weight:700;">${safeMeta}</p>` : ""}
                <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;font-weight:600;color:#111827;">${safeTitle}</h1>
                ${safeExcerpt ? `<p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:#4b5563;">${safeExcerpt}</p>` : ""}
                <a href="${safeArticleUrl}" style="display:inline-block;padding:12px 24px;background-color:#2563eb;color:#ffffff;font-size:14px;font-weight:600;border-radius:999px;text-decoration:none;">
                  Read the full essay
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;border-top:1px solid #f1efe8;font-size:12px;color:#71717a;">
                You're receiving this because you subscribed to essays on sulemalik.com.
                <a href="${safeUnsubscribeUrl}" style="color:#52525b;text-decoration:underline;">Unsubscribe</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    from,
    to: [cleanEmail],
    reply_to: DEFAULT_RECIPIENT_EMAIL,
    subject,
    html,
    text: textLines.join("\n"),
    headers: {
      "List-Unsubscribe": `<${data.unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

export async function sendWelcomeEmailViaResend(
  data: WelcomeEmailPayload,
  config: {
    apiKey: string;
    from?: string | undefined;
    fetchImpl?: typeof fetch | undefined;
  },
) {
  const payload = buildWelcomeEmail(data, { from: config.from });
  return postToResend(payload, config.apiKey, config.fetchImpl);
}

export async function sendNewArticleEmailViaResend(
  data: NewArticleEmailPayload,
  config: {
    apiKey: string;
    from?: string | undefined;
    fetchImpl?: typeof fetch | undefined;
  },
) {
  const payload = buildNewArticleEmail(data, { from: config.from });
  return postToResend(payload, config.apiKey, config.fetchImpl);
}

async function postToResend(
  payload: Record<string, unknown>,
  apiKey: string,
  fetchImpl?: typeof fetch,
): Promise<{ id?: string | undefined }> {
  const fetcher = fetchImpl ?? fetch;
  const response = await fetcher(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Resend API error (${response.status}): ${errorText || response.statusText}`);
  }

  const body = (await response.json().catch(() => ({}))) as { id?: string };
  return { id: body.id };
}

export async function sendNewsletterEmailViaResend(
  data: NewsletterPayload,
  config: {
    apiKey: string;
    from?: string | undefined;
    to?: string | undefined;
    submittedAt?: string | undefined;
    fetchImpl?: typeof fetch | undefined;
  },
) {
  const payload = buildNewsletterEmail(data, {
    from: config.from,
    to: config.to,
    submittedAt: config.submittedAt,
  });
  return postToResend(payload, config.apiKey, config.fetchImpl);
}

export async function sendFeedbackEmailViaResend(
  data: ReaderFeedbackPayload,
  config: {
    apiKey: string;
    from?: string | undefined;
    to?: string | undefined;
    submittedAt?: string | undefined;
    fetchImpl?: typeof fetch | undefined;
  },
) {
  const payload = buildFeedbackEmail(data, {
    from: config.from,
    to: config.to,
    submittedAt: config.submittedAt,
  });
  return postToResend(payload, config.apiKey, config.fetchImpl);
}
