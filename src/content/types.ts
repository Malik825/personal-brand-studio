// ---------------------------------------------------------------------------
// Content type definitions & provider interface
// ---------------------------------------------------------------------------
// These types are the contract between the UI and the data source.
// When connecting Sanity, the provider returns objects matching these shapes;
// components never change.
// ---------------------------------------------------------------------------

/** An author profile. */
export type Author = {
  name: string;
  role: string;
  bio?: string | undefined;
  image?: string | undefined;
  location?: string | undefined;
  email?: string | undefined;
  linkedin?: string | undefined;
  github?: string | undefined;
  twitter?: string | undefined;
};

/** Site-wide config (name, contact details, tech stack). */
export type SiteConfig = {
  name: string;
  role: string;
  email: string;
  linkedin: string;
  github?: string;
  location: string;
  stack: string[];
  author?: Author | undefined;
};

/** A gallery screenshot attached to a project case study. */
export type ProjectGalleryItem = {
  url: string;
  alt: string;
  caption?: string | undefined;
  viewRole?: "customer" | "admin" | undefined;
};

/** A project case study. */
export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  stack: string[];
  tone: "ink" | "rose" | "navy" | "sand";
  challenge: string;
  approach: string[];
  outcome: string;
  image?: string;
  imageAlt?: string;
  gallery?: ProjectGalleryItem[] | undefined;
  order?: number;
  featured?: boolean;
  url?: string | undefined;
  caseStudyUrl?: string | undefined;
  githubUrl?: string | undefined;
  updatedAt?: string | undefined;
  metric?: {
    value: string;
    label: string;
  };
};

/** Section inside a long-form article. */
export type ArticleSection = {
  id: string;
  title: string;
  paragraphs: string[];
  callout?: {
    label: string;
    text: string;
  };
  quote?: string;
};

/** A writing/blog article. */
export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingTime: string;
  topic: string;
  /** Array of paragraph strings for now; will become Portable Text blocks with Sanity. */
  body: string[];
  image?: string | undefined;
  featured?: boolean | undefined;
  tags?: string[] | undefined;
  takeaways?: string[] | undefined;
  sections?: ArticleSection[] | undefined;
  relatedProjectSlug?: string | undefined;
  author?: Author | undefined;
  seoTitle?: string | undefined;
  seoDescription?: string | undefined;
  updatedAt?: string | undefined;
  views?: number | undefined;
};

/** A work-experience entry. */
export type Experience = {
  period: string;
  role: string;
  org: string;
  note: string;
};

/** A client or stakeholder testimonial. */
export type Testimonial = {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  companyLogo?: string | undefined;
  companyLogoAlt?: string | undefined;
  projectSlug?: string | undefined;
  order?: number | undefined;
};

/** Section copy for the Testimonials block. */
export type TestimonialsCopy = {
  eyebrow: string;
  heading: string;
  subheading: string;
  caseStudyLabel: string;
};

/** A section on the About page. */
export type AboutSection = {
  title: string;
  body: string;
};

export type CapabilityGroup = {
  category: string;
  items: string[];
};

export type OperatingPrinciple = {
  number: string;
  title: string;
  tagline: string;
  body: string;
};

export type LearningTopic = {
  id?: string;
  number?: string;
  title: string;
  category: string;
  badge: string;
  status?: string;
  description: string;
  whyItMatters?: string;
  tools?: string[];
  takeaways: string[];
};

/** All content rendered on the About page. */
export type AboutContent = {
  intro: string;
  bio?: string[] | undefined;
  sections: AboutSection[];
  capabilities: string[];
  capabilityGroups?: CapabilityGroup[] | undefined;
  principles?: OperatingPrinciple[] | undefined;
  learningTopics?: LearningTopic[] | undefined;
};

// ---------------------------------------------------------------------------
// Provider interface
// ---------------------------------------------------------------------------
// Implement this interface once per data source (static, Sanity, etc.).
// The active provider is selected in src/content/index.ts.
// ---------------------------------------------------------------------------

export interface ContentProvider {
  getSite(): Promise<SiteConfig>;
  getProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | undefined>;
  getArticles(): Promise<Article[]>;
  getArticle(slug: string): Promise<Article | undefined>;
  getExperience(): Promise<Experience[]>;
  getTestimonials(): Promise<Testimonial[]>;
  getAbout(): Promise<AboutContent>;
}
