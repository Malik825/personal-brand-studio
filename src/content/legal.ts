export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  metaTitle: string;
  metaDescription: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
  relatedLink: {
    label: string;
    to: "/privacy" | "/terms";
  };
}

export const privacyPolicy: LegalDocument = {
  title: "Privacy Policy",
  metaTitle: "Privacy Policy | Sule Malik",
  metaDescription:
    "How sulemalik.com handles contact form enquiries, the portfolio assistant, cookieless analytics, and browser storage.",
  lastUpdated: "December 1, 2026",
  intro:
    "This page explains what information is processed when you visit sulemalik.com, submit a contact form, or use the portfolio assistant.",
  sections: [
    {
      id: "overview",
      heading: "Overview",
      paragraphs: [
        "sulemalik.com is a personal engineering portfolio operated by Sule Malik. You can browse the site, read essays, and ask the portfolio assistant questions without creating an account.",
        "We do not run third-party advertising networks, sell personal data, or broker visitor information. Questions or requests about your data can be sent to abdulmaliksuleman75@gmail.com.",
      ],
    },
    {
      id: "contact-enquiries",
      heading: "Contact, newsletter & feedback",
      paragraphs: [
        "When you submit the form on /contact, we collect only the details you enter: your name, email address, optional company name, selected service or timeline, and your message.",
        "If you subscribe for new essays or send reader feedback on /writing, your email address or feedback note is likewise delivered by email via Resend and stored in Supabase solely to send new writing updates or read and reply to your note.",
      ],
    },
    {
      id: "portfolio-assistant",
      heading: "Portfolio assistant",
      paragraphs: [
        "Questions sent through /ask or the assistant drawer are processed on our server and may be forwarded to configured third-party AI inference providers (such as Hugging Face, Groq, or OpenAI) to generate answers grounded in published portfolio content.",
        "Assistant conversation history is stored locally in your browser's localStorage under your active browser session—not in visitor accounts or server-side chat logs. You can delete any thread inside /ask or clear your browser storage at any time.",
        "Please avoid entering passwords, payment details, or sensitive confidential information into the assistant.",
      ],
    },
    {
      id: "analytics-and-cookies",
      heading: "Analytics, cookies & local storage",
      paragraphs: [
        "We use PostHog analytics configured in cookieless memory-only mode and configured to honor browser Do Not Track settings. It measures aggregate page views and interactions within a page load without setting analytics cookies or storing persistent cross-session tracking identifiers.",
        "We do not use advertising cookies or cross-site trackers. Browser storage is limited to strictly functional state, specifically your local assistant conversation threads in localStorage.",
      ],
      bullets: [
        "PostHog analytics: memory-only persistence (no analytics cookies).",
        "Assistant conversations: browser localStorage only, user-controlled.",
        "Do Not Track (DNT): respected automatically.",
      ],
    },
    {
      id: "retention-and-rights",
      heading: "Data retention & your rights",
      paragraphs: [
        "Contact enquiries are kept only as long as needed to respond to you and maintain ordinary project or business correspondence.",
        "Depending on where you live, you may request access to, correction of, or deletion of personal information you submitted through the contact form. Email abdulmaliksuleman75@gmail.com and your request will be handled promptly.",
      ],
    },
    {
      id: "updates",
      heading: "Updates to this policy",
      paragraphs: [
        "If site features or data practices change in a meaningful way, this page and its \"Last updated\" date will be updated accordingly.",
      ],
    },
  ],
  relatedLink: {
    label: "Read Terms & Conditions",
    to: "/terms",
  },
};

export const termsOfUse: LegalDocument = {
  title: "Terms & Conditions",
  metaTitle: "Terms & Conditions | Sule Malik",
  metaDescription:
    "Terms governing the use of sulemalik.com, original writing, project showcases, and the portfolio assistant.",
  lastUpdated: "December 1, 2026",
  intro:
    "These terms apply to browsing sulemalik.com and using its public features, including the contact form and portfolio assistant.",
  sections: [
    {
      id: "informational-purpose",
      heading: "Informational purpose",
      paragraphs: [
        "sulemalik.com presents engineering case studies, technical essays, and background information for prospective employers, founders, teams, and clients.",
        "Browsing the site or submitting an enquiry does not by itself create a client, consulting, partnership, or employment relationship. Any project work or engagement is governed by a separate written agreement.",
      ],
    },
    {
      id: "intellectual-property",
      heading: "Intellectual property",
      paragraphs: [
        "Unless noted otherwise, original essays, copy, photography, and custom interface code on this site belong to Sule Malik. You are welcome to link to pages or quote short excerpts with clear attribution, but you may not republish full articles or clone the portfolio as your own.",
        "Client names, product names, logos, and external screenshots belong to their respective owners and are shown solely to describe engineering work.",
      ],
    },
    {
      id: "assistant-disclaimer",
      heading: "Portfolio assistant",
      paragraphs: [
        "Answers from the portfolio assistant are generated automatically for quick reference and may occasionally omit nuance or contain errors. For hiring, availability, or project scope details, please confirm directly via /contact or email.",
      ],
    },
    {
      id: "external-links",
      heading: "External links",
      paragraphs: [
        "Case studies, essays, and profile sections link to external websites such as live deployments, GitHub, and LinkedIn for convenience. Sule Malik does not control external sites and is not responsible for their availability, content, or privacy practices.",
      ],
    },
    {
      id: "disclaimer",
      heading: "Disclaimer & liability",
      paragraphs: [
        "This website is provided on an \"as is\" and \"as available\" basis without warranties of any kind. To the extent permitted by applicable law, Sule Malik is not liable for indirect, incidental, or consequential damages arising from your use of the site.",
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      paragraphs: [
        "If you have questions about these terms, reach out via /contact or email abdulmaliksuleman75@gmail.com.",
      ],
    },
  ],
  relatedLink: {
    label: "Read Privacy Policy",
    to: "/privacy",
  },
};
