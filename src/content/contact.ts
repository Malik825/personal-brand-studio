// ---------------------------------------------------------------------------
// Contact page copy and options (typed, CMS-ready)
// ---------------------------------------------------------------------------

export const contactCopy = {
  badge: "Open to projects & engineering roles",
  titlePrefix: "Let's work",
  titleEmphasis: "together.",
  subtitle:
    "Connect professionally to discuss engineering roles, collaborations, or a product problem you're working through. Looking for structured project scoping and pricing? Visit webaddict.me.",
  directContact: {
    heading: "Direct email",
    primaryCta: "Email",
    gmailCta: "Gmail",
    copyCta: "Copy",
    copiedLabel: "Copied",
  },
  location: {
    heading: "Location",
    place: "Kumasi, Ghana · GMT (UTC+0)",
    availability: "Available for remote projects and roles worldwide.",
  },
  profiles: {
    heading: "Profiles",
    linkedinLabel: "LinkedIn",
    linkedinAction: "Connect",
    linkedinUrl: "https://www.linkedin.com/in/sule-malik-14a8501a9/",
    githubLabel: "GitHub",
    githubAction: "GitHub",
    githubUrl: "https://github.com/Malik825",
  },
  form: {
    step1Label: "What brings you here?",
    serviceOptions: [
      "Business website",
      "Web app or SaaS",
      "Improve existing product",
      "Full-time engineering role",
      "Freelance / contract",
      "Something else",
    ] as const,
    step2Label: "Timeline",
    timelineOptions: ["Immediately", "1–2 months", "Flexible"] as const,
    step3Label: "Your details",
    fields: {
      nameLabel: "Name",
      namePlaceholder: "e.g. Sarah Jenkins",
      emailLabel: "Email",
      emailPlaceholder: "sarah@company.com",
      companyLabel: "Company",
      companyOptional: "(optional)",
      companyPlaceholder: "e.g. Acme Studio or Independent",
      overviewLabel: "Project or role details",
      overviewPlaceholder: "What are you trying to build or solve?",
    },
    validationError:
      "Please fill in your name, email, and brief project or role details.",
    submissionError:
      "Something went wrong sending your enquiry. Please try again or email me directly.",
    submitLabel: "Send enquiry",
    submittingLabel: "Sending enquiry...",
    closingNote: "Usually replies within 1 business day.",
    privacyNote: "Privacy Policy",
    success: {
      eyebrow: "Enquiry sent",
      headingPrefix: "Enquiry",
      headingEmphasis: "received.",
      bodyPrefix: "Thank you for reaching out,",
      bodyMiddle: "I've received your message and will reply directly to",
      bodySuffix: "soon.",
      summaryHeading: "Submission summary",
      topicLabel: "Reason",
      timelineLabel: "Timeline",
      companyLabel: "Organisation",
      directFallback: "Need to share attachments or follow up right away? Email",
      doneLabel: "Done",
      exploreWork: "Explore case studies",
    },
  },
} as const;
