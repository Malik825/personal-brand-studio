import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Page } from "@/components/site/Layout";
import { FadeUp } from "@/components/motion/FadeUp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getSite } from "@/content";
import { contactCopy } from "@/content/contact";
import {
  conversionCopy,
  directChannels,
  getWhatsAppHref,
  type ContactSearchParams,
} from "@/content/conversion";
import { submitContactInquiry } from "@/server/inquiry";
import { trackEvent } from "@/lib/analytics/posthog";
import { buildPageMeta, PERSON_ID, SITE_URL } from "@/lib/seo";
import { GithubIcon, LinkedinIcon } from "@/components/icons/TechIcons";
import { ArrowUpRight, Calendar, Check, Copy, Globe, Mail, MessageCircle, Send, X } from "lucide-react";

function readSearchString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearchParams => ({
    service: readSearchString(search["service"]),
    timeline: readSearchString(search["timeline"]),
    project: readSearchString(search["project"]),
    ref: readSearchString(search["ref"]),
    brief: readSearchString(search["brief"]),
  }),
  loader: async () => {
    return { site: await getSite() };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "Contact Sule Malik | Websites, Products & Engineering",
      description:
        "Contact Sule Malik to discuss a business website, custom web application, digital product, or software engineering opportunity.",
      path: "/contact",
      type: "website",
      imageAlt: "Contact Sule Malik — Product-minded Software Engineer",
    });

    return {
      meta: seo.meta,
      links: [seo.canonicalLink],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "@id": `${SITE_URL}/contact#webpage`,
            url: seo.url,
            name: "Contact Sule Malik | Websites, Products & Engineering",
            description: seo.description,
            mainEntity: {
              "@id": PERSON_ID,
            },
          }),
        },
      ],
    };
  },
  component: Contact,
});

const SERVICE_OPTIONS = contactCopy.form.serviceOptions;
const TIMELINE_OPTIONS = contactCopy.form.timelineOptions;

interface SubmittedInquiry {
  name: string;
  email: string;
  company?: string | undefined;
  serviceType: string;
  timeline: string;
}

export function Contact() {
  const { site } = Route.useLoaderData();
  const search = Route.useSearch();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState<SubmittedInquiry | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const matchedService =
    SERVICE_OPTIONS.find((opt) => opt.toLowerCase() === search.service?.toLowerCase()) ??
    SERVICE_OPTIONS[0];
  const matchedTimeline =
    TIMELINE_OPTIONS.find((opt) => opt.toLowerCase() === search.timeline?.toLowerCase()) ??
    TIMELINE_OPTIONS[0];
  const initialBrief =
    search.brief ||
    (search.project
      ? `Hi Sule, I saw your case study on ${search.project} and would like to discuss something similar.`
      : "");
  const initialSourceLabel = search.project
    ? search.project
    : search.ref === "assistant"
      ? "Portfolio Assistant"
      : search.ref === "scope_widget"
        ? "Homepage brief"
        : search.ref === "article"
          ? "Writing"
          : null;

  // Form interactive state
  const [selectedService, setSelectedService] = useState<string>(matchedService);
  const [selectedTimeline, setSelectedTimeline] = useState<string>(matchedTimeline);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState(initialBrief);
  const [prefillLabel, setPrefillLabel] = useState<string | null>(initialSourceLabel);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (search.service || search.timeline || search.project || search.brief) {
      setSelectedService(matchedService);
      setSelectedTimeline(matchedTimeline);
      if (initialBrief) setMessage(initialBrief);
      setPrefillLabel(initialSourceLabel);
    }
  }, [
    search.service,
    search.timeline,
    search.project,
    search.brief,
    matchedService,
    matchedTimeline,
    initialBrief,
    initialSourceLabel,
  ]);

  const requestIntroCall = () => {
    trackEvent("quick_call_requested", { surface: "contact_sidebar" });
    setSelectedTimeline(TIMELINE_OPTIONS[0]);
    setMessage((prev) =>
      prev.trim() ? prev : conversionCopy.quickConnect.fallbackCallBrief,
    );
    setPrefillLabel("15-min intro call");
    nameInputRef.current?.focus();
    nameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const whatsAppHref = getWhatsAppHref(conversionCopy.quickConnect.whatsappPrefill);

  const contactEmail = site.email || "abdulmaliksuleman75@gmail.com";
  const linkedinUrl = site.linkedin || contactCopy.profiles.linkedinUrl;
  const githubUrl = site.github || contactCopy.profiles.githubUrl;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // fallback
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCompany = company.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError(contactCopy.form.validationError);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await submitContactInquiry({
        data: {
          name: trimmedName,
          email: trimmedEmail,
          company: trimmedCompany || undefined,
          serviceType: selectedService,
          timeline: selectedTimeline,
          message: trimmedMessage,
        },
      });
      const enquiryCategory =
        selectedService === "Full-time engineering role" ? "employment" : "business";
      trackEvent("contact_form_submitted", {
        service_type: selectedService,
        enquiry_category: enquiryCategory,
        timeline: selectedTimeline,
        has_company: Boolean(trimmedCompany),
      });
      setSubmittedInquiry({
        name: trimmedName,
        email: trimmedEmail,
        company: trimmedCompany || undefined,
        serviceType: selectedService,
        timeline: selectedTimeline,
      });
      setModalOpen(true);
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
      setSelectedService(SERVICE_OPTIONS[0]);
      setSelectedTimeline(TIMELINE_OPTIONS[0]);
    } catch (err) {
      console.warn("[Contact] Server submission note:", err);
      setError(
        err instanceof Error && err.message ? err.message : contactCopy.form.submissionError,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      {/* Compact Hero */}
      <header className="container-site pt-8 pb-8 md:pt-12 md:pb-10">
        <FadeUp>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] font-medium text-foreground backdrop-blur-sm">
            <span className="relative flex size-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span>{contactCopy.badge}</span>
          </span>

          <h1 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl lg:text-6xl">
            {contactCopy.titlePrefix}{" "}
            <em className="font-serif italic font-normal text-primary">
              {contactCopy.titleEmphasis}
            </em>
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {contactCopy.subtitle}
          </p>
        </FadeUp>
      </header>

      {/* Main Grid: Form Front-and-Center + Compact Sticky Sidebar */}
      <section className="container-site grid gap-10 pb-20 lg:grid-cols-[1.5fr_1fr] lg:items-start lg:gap-12">
        {/* Interactive Enquiry Form */}
        <FadeUp delay={0.05}>
          <div className="rounded-3xl border border-border bg-card/70 p-6 md:p-8 backdrop-blur-md shadow-sm">
            <form onSubmit={onSubmit} className="space-y-6">
              {prefillLabel && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-xs text-foreground">
                  <span>
                    {conversionCopy.contactPrefillBanner.prefix}{" "}
                    <strong className="font-medium text-primary">{prefillLabel}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefillLabel(null);
                      setMessage("");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3" aria-hidden="true" />
                    <span>{conversionCopy.contactPrefillBanner.clearLabel}</span>
                  </button>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              {/* Topic */}
              <fieldset className="space-y-2.5">
                <legend className="block text-xs font-mono font-medium uppercase tracking-widest text-muted-foreground">
                  {contactCopy.form.step1Label}
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {SERVICE_OPTIONS.map((opt) => {
                    const isSelected = selectedService === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedService(opt)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-snug font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-background/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                        }`}
                      >
                        <span>{opt}</span>
                        {isSelected && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Timeline */}
              <fieldset className="space-y-2.5">
                <legend className="block text-xs font-mono font-medium uppercase tracking-widest text-muted-foreground">
                  {contactCopy.form.step2Label}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {TIMELINE_OPTIONS.map((t) => {
                    const isSelected = selectedTimeline === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedTimeline(t)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-semibold"
                            : "border-border bg-background/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Details */}
              <div className="space-y-4">
                <span className="block text-xs font-mono font-medium uppercase tracking-widest text-muted-foreground">
                  {contactCopy.form.step3Label}
                </span>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-foreground/85 mb-1.5"
                    >
                      {contactCopy.form.fields.nameLabel} <span className="text-primary">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      required
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={contactCopy.form.fields.namePlaceholder}
                      className="w-full rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-foreground/85 mb-1.5"
                    >
                      {contactCopy.form.fields.emailLabel} <span className="text-primary">*</span>
                    </label>
                    <input
                      id="contact-email"
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={contactCopy.form.fields.emailPlaceholder}
                      className="w-full rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-company"
                    className="block text-xs font-medium text-foreground/85 mb-1.5"
                  >
                    {contactCopy.form.fields.companyLabel}{" "}
                    <span className="text-muted-foreground/70 font-normal">
                      {contactCopy.form.fields.companyOptional}
                    </span>
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={contactCopy.form.fields.companyPlaceholder}
                    className="w-full rounded-xl border border-input bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-foreground/85"
                    >
                      {contactCopy.form.fields.overviewLabel}{" "}
                      <span className="text-primary">*</span>
                    </label>
                    <span className="text-[11px] text-muted-foreground">
                      {message.length}/2000
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={contactCopy.form.fields.overviewPlaceholder}
                    maxLength={2000}
                    className="w-full rounded-xl border border-input bg-background/80 p-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors resize-y leading-relaxed"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:opacity-95 disabled:opacity-50 sm:w-auto cursor-pointer"
                >
                  <Send
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    {loading ? contactCopy.form.submittingLabel : contactCopy.form.submitLabel}
                  </span>
                </button>
                <p className="mt-3 text-xs text-muted-foreground">
                  {contactCopy.form.closingNote}{" "}
                  <Link
                    to="/privacy"
                    className="underline underline-offset-4 transition-colors hover:text-foreground"
                  >
                    {contactCopy.form.privacyNote}
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </FadeUp>

        {/* Compact Sticky Sidebar */}
        <FadeUp delay={0.1}>
          <aside className="space-y-6 lg:sticky lg:top-24">
            {/* Quick Connect: 15-min call + optional WhatsApp */}
            <div className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono uppercase tracking-widest text-primary">
                  {conversionCopy.quickConnect.heading}
                </h2>
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Calendar className="size-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                {directChannels.bookingUrl
                  ? conversionCopy.quickConnect.bookingTitle
                  : conversionCopy.quickConnect.fallbackCallTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {directChannels.bookingUrl
                  ? conversionCopy.quickConnect.bookingSubtitle
                  : conversionCopy.quickConnect.fallbackCallSubtitle}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {directChannels.bookingUrl ? (
                  <a
                    href={directChannels.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("booking_link_clicked", { surface: "contact_sidebar" })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Calendar className="size-3.5" aria-hidden="true" />
                    <span>{conversionCopy.quickConnect.bookingCta}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={requestIntroCall}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <Calendar className="size-3.5" aria-hidden="true" />
                    <span>{conversionCopy.quickConnect.fallbackCallCta}</span>
                  </button>
                )}

                {whatsAppHref ? (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("whatsapp_clicked", { surface: "contact_sidebar" })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <MessageCircle className="size-3.5 text-emerald-500" aria-hidden="true" />
                    <span>{conversionCopy.quickConnect.whatsappCta}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>

            {/* Direct Email */}
            <div className="rounded-2xl border border-border bg-card/45 p-5 backdrop-blur-sm transition-colors hover:border-foreground/20">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  {contactCopy.directContact.heading}
                </h2>
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail className="size-3.5" aria-hidden="true" />
                </span>
              </div>

              <button
                type="button"
                onClick={copyEmail}
                className="group mt-3 flex w-full items-center justify-between rounded-xl p-2 -mx-2 text-left transition-colors hover:bg-card/80 cursor-pointer"
                aria-label={`Copy email address ${contactEmail}`}
                title="Click to copy email address"
              >
                <span className="text-sm font-medium tracking-tight text-foreground sm:text-base font-mono break-all">
                  {contactEmail}
                </span>
                <span className="text-xs font-mono text-muted-foreground group-hover:text-primary transition-colors flex items-center gap-1 shrink-0 ml-2">
                  {copiedEmail ? (
                    <>
                      <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {contactCopy.directContact.copiedLabel}!
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>{contactCopy.directContact.copyCta}</span>
                    </>
                  )}
                </span>
              </button>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <span>{contactCopy.directContact.primaryCta}</span>
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <span>{contactCopy.directContact.gmailCta}</span>
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="size-3 text-emerald-500" aria-hidden="true" />
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {contactCopy.directContact.copiedLabel}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3 text-muted-foreground" aria-hidden="true" />
                      <span>{contactCopy.directContact.copyCta}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Location */}
            <div className="border-y border-border py-5">
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 size-4 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                    {contactCopy.location.heading}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {contactCopy.location.place}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {contactCopy.location.availability}
                  </p>
                </div>
              </div>
            </div>

            {/* Profiles */}
            <div>
              <h2 className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                {contactCopy.profiles.heading}
              </h2>
              <ul className="mt-2 divide-y divide-border/60">
                <li>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Sule Malik on LinkedIn (opens in a new tab)"
                    className="group flex items-center justify-between py-2.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <LinkedinIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span>{contactCopy.profiles.linkedinLabel}</span>
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                      <span>{contactCopy.profiles.linkedinAction}</span>
                      <ArrowUpRight
                        className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Sule Malik on GitHub (opens in a new tab)"
                    className="group flex items-center justify-between py-2.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <GithubIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span>{contactCopy.profiles.githubLabel}</span>
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                      <span>{contactCopy.profiles.githubAction}</span>
                      <ArrowUpRight
                        className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </FadeUp>
      </section>

      {/* Enquiry Confirmation Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md rounded-3xl border border-border bg-card/95 p-0 shadow-2xl backdrop-blur-xl sm:rounded-3xl overflow-hidden">
          <div className="p-7 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/25 dark:text-emerald-400"
              >
                <Check className="size-5 stroke-[2.4]" aria-hidden="true" />
              </motion.div>
              <span className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
                {contactCopy.form.success.eyebrow}
              </span>
            </div>

            <DialogHeader className="space-y-2.5 text-left">
              <DialogTitle className="font-display text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                {contactCopy.form.success.headingPrefix}{" "}
                <em className="font-serif italic font-normal text-primary">
                  {contactCopy.form.success.headingEmphasis}
                </em>
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {contactCopy.form.success.bodyPrefix}{" "}
                <strong className="font-medium text-foreground">
                  {submittedInquiry?.name}
                </strong>
                . {contactCopy.form.success.bodyMiddle}{" "}
                <span className="font-medium text-foreground break-all">
                  {submittedInquiry?.email}
                </span>{" "}
                {contactCopy.form.success.bodySuffix}
              </DialogDescription>
            </DialogHeader>

            {submittedInquiry && (
              <div className="rounded-2xl border border-border/80 bg-background/70 p-4 space-y-2.5">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground">
                  {contactCopy.form.success.summaryHeading}
                </p>
                <dl className="grid gap-2 text-xs sm:text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">
                      {contactCopy.form.success.topicLabel}
                    </dt>
                    <dd className="font-medium text-foreground text-right">
                      {submittedInquiry.serviceType}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">
                      {contactCopy.form.success.timelineLabel}
                    </dt>
                    <dd className="font-medium text-foreground text-right">
                      {submittedInquiry.timeline}
                    </dd>
                  </div>
                  {submittedInquiry.company && (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">
                        {contactCopy.form.success.companyLabel}
                      </dt>
                      <dd className="font-medium text-foreground text-right">
                        {submittedInquiry.company}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
              {contactCopy.form.success.directFallback}{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="font-mono text-foreground underline underline-offset-4 transition-colors hover:text-primary break-all"
              >
                {contactEmail}
              </a>
              .
            </p>

            <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                {contactCopy.form.success.doneLabel}
              </button>
              <Link
                to="/work"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                <span>{contactCopy.form.success.exploreWork}</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
