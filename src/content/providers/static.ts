import type {
  AboutContent,
  Article,
  Author,
  ContentProvider,
  Experience,
  Project,
  SiteConfig,
  Testimonial,
  TestimonialsCopy,
} from "../types";

export const suleMalikAuthor: Author = {
  name: "Sule Malik",
  role: "Product Engineer",
  bio: "Product-minded software engineer specializing in React 19, TypeScript, Node/Express, and high-performance web systems. Based in Asante Mampong, Ghana.",
  image: "https://cdn.sanity.io/images/wcfopvjq/production/263d54617b133650d6aa93c7639c82b097eafa9e-1086x1448.png",
  location: "Asante Mampong, Ghana",
  email: "abdulmaliksuleman75@gmail.com",
  linkedin: "https://www.linkedin.com/in/sule-malik",
  github: "https://github.com/malik825",
  twitter: "https://twitter.com/SuleMalik",
};

export const siteConfig: SiteConfig = {
  name: "Sule Malik",
  role: "Product-minded software engineer",
  email: "abdulmaliksuleman75@gmail.com",
  linkedin: "https://www.linkedin.com/in/sule-malik",
  github: "https://github.com/malik825",
  location: "Asante Mampong, Kumasi, Ghana",
  stack: ["React", "Next.js", "TypeScript", "Node/Express", "Angular"],
  author: suleMalikAuthor,
};

export const aboutContent: AboutContent = {
  intro:
    "I'm Sule Malik, a product-minded software engineer based in Asante Mampong, Ghana, working across product engineering, product analytics, and growth engineering.",
  bio: [
    "I'm Sule Malik, a product-minded software engineer based in Asante Mampong, Ghana. I build reliable web applications, commerce platforms, and internal tools across frontend and full-stack TypeScript, then instrument and improve them so they drive real business outcomes.",
    "My work connects three disciplines: building maintainable software (**Product Engineering**), instrumenting how real users behave with PostHog, GA4, and Google Tag Manager (**Product Analytics**), and improving discoverability, conversion, and operational workflows (**Growth Engineering**).",
    "I collaborate with founders and distributed product teams across time zones, taking ownership from scoping and architecture through analytics setup, technical SEO, and production delivery.",
  ],
  principles: [
    {
      number: "01",
      title: "Clarity Over Cleverness",
      tagline: "Architecture that outlasts trends",
      body: "Good software is clear before it is clever. I favor simple architectures, explicit data flows, and modular components that are effortless to refactor, because real products evolve much faster than rigid plans.",
    },
    {
      number: "02",
      title: "Product-Led Problem Solving",
      tagline: "Code as a business lever",
      body: "Before writing code, I obsess over who the feature is for and what measurable success looks like. That context shapes every trade-off: what to build first, what to simplify, and what to leave out.",
    },
    {
      number: "03",
      title: "Craft & Micro-Interactions",
      tagline: "The tactile user experience",
      body: "Motion and responsiveness aren't cosmetic additions; they are communication. Fluid 60fps gestures, optimistic updates, and instant visual feedback turn utility into delightful, trustworthy software.",
    },
    {
      number: "04",
      title: "Autonomous Collaboration",
      tagline: "Async rigor across time zones",
      body: "Experienced in remote-first environments across GMT, EST, and CET. High agency means clear written documentation, continuous visibility, and taking end-to-end ownership from concept to production.",
    },
  ],
  capabilityGroups: [
    {
      category: "Product Engineering",
      items: [
        "React, Next.js, Angular, TanStack Start",
        "TypeScript & JavaScript (ES6+)",
        "State Management (Redux Toolkit, NgRx, RxJS, Zustand)",
        "Node.js, Express, REST APIs & Zod Validation",
        "Supabase, PostgreSQL, MongoDB & Drizzle ORM",
        "Headless CMS (Sanity, Directus) & Component Systems",
      ],
    },
    {
      category: "Product Analytics",
      items: [
        "PostHog (Events, Funnels & UTM Dashboards)",
        "Google Analytics 4 (GA4) & Tag Manager (GTM)",
        "Event Taxonomy & Tracking Plans",
        "Bot, Localhost & Internal Traffic Filtering",
        "Conversion & Drop-off Analysis",
      ],
    },
    {
      category: "Growth Engineering & Operations",
      items: [
        "Technical SEO, Canonical URLs & Core Web Vitals",
        "Structured Data (JSON-LD), Sitemaps, RSS & IndexNow",
        "Checkout UX & Conversion Optimization",
        "Payment & Webhook Workflows (Paystack, Moolre)",
        "Testing (Vitest), Git Workflows & Automation",
      ],
    },
  ],
  sections: [
    {
      title: "Background",
      body: "I'm a software engineer who has spent my career building customer-facing web products — SaaS platforms, booking systems, e-commerce and subscription services. I work mostly on the frontend and product layer, where engineering decisions meet real users.",
    },
    {
      title: "Engineering philosophy",
      body: "Good software is clear before it is clever. I favour simple architectures, readable code and components that are easy to change, because products always evolve faster than anyone plans.",
    },
    {
      title: "Product-oriented problem solving",
      body: "Before writing code I want to understand who the feature is for and what success looks like. That context shapes the trade-offs: what to build first, what to simplify and what to leave out.",
    },
    {
      title: "Distributed teams",
      body: "I'm used to working remotely with designers, product managers and engineers across time zones. That means clear written communication, ownership of outcomes and keeping work visible.",
    },
  ],
  capabilities: [
    "React",
    "Next.js",
    "Angular",
    "TanStack Start",
    "TypeScript",
    "Node/Express",
    "Supabase & PostgreSQL",
    "MongoDB & Drizzle ORM",
    "State management",
    "PostHog & GA4",
    "Technical SEO",
    "Headless CMS",
  ],
  learningTopics: [
    {
      id: "ai",
      number: "01",
      title: "AI-Assisted Applications",
      category: "Emerging Exploration",
      badge: "AI SDK & Grounded Chat",
      status: "Exploring",
      whyItMatters:
        "AI interfaces are most useful when grounded in verified domain data with clear fallbacks rather than open-ended guesswork.",
      tools: [
        "Vercel AI SDK",
        "Structured Grounding",
        "Streaming Responses",
        "Deterministic Fallbacks",
      ],
      description:
        "Experimenting with grounded AI assistants and semantic search in web applications — focusing on reliable streaming, clear boundaries, and graceful degradation when models are unavailable.",
      takeaways: [
        "Grounding LLM responses strictly in CMS content",
        "Streaming UI patterns and client-side state isolation",
        "Deterministic fallbacks for cost and reliability",
      ],
    },
    {
      id: "agentic",
      number: "02",
      title: "Agentic Workflows",
      category: "Emerging Exploration",
      badge: "MCP & Tool Orchestration",
      status: "Exploring",
      whyItMatters:
        "Connecting structured tools to AI workflows can reduce repetitive operational work across content, analytics, and development.",
      tools: [
        "Model Context Protocol (MCP)",
        "Webhook Automation",
        "Structured Tool Schemas",
      ],
      description:
        "Exploring how Model Context Protocol (MCP) servers and structured tool-calling workflows can connect CMS content, analytics dashboards, and engineering checks safely with human review.",
      takeaways: [
        "Designing narrow, verifiable tool boundaries",
        "Human-in-the-loop review for content and analytics workflows",
        "Automating routine checks without sacrificing control",
      ],
    },
    {
      id: "aeo-geo",
      number: "03",
      title: "Modern Search & Discovery (AEO / GEO)",
      category: "Emerging Exploration",
      badge: "AI Overviews & Citation Grounding",
      status: "Researching",
      whyItMatters:
        "Discovery is expanding beyond traditional search results into AI-generated summaries that rely on clear entities and verifiable claims.",
      tools: [
        "Entity Graphs",
        "Structured Claim Anchors",
        "Semantic Content Modeling",
      ],
      description:
        "Researching how technical SEO intersects with generative search engines (Perplexity, ChatGPT Search, Google AI Overviews) through clear entity relationships and concise, factual writing.",
      takeaways: [
        "Answer Engine Optimization (AEO) content structure",
        "Entity consistency across domains and structured data",
        "Clear factual attribution over keyword stuffing",
      ],
    },
    {
      id: "react-native",
      number: "04",
      title: "Advanced Mobile Engineering",
      category: "Emerging Exploration",
      badge: "Expo & Reanimated",
      status: "Active Spikes",
      whyItMatters:
        "Responsive gestures and offline resilience determine whether cross-platform mobile apps feel genuinely native.",
      tools: [
        "Expo (CNG)",
        "React Native Reanimated",
        "Gesture Handler",
        "Local-First SQLite",
      ],
      description:
        "Building experimental prototypes with React Native, Expo, and Reanimated to sharpen gesture choreography, UI-thread animation smoothness, and offline-first local state sync.",
      takeaways: [
        "UI-thread worklets for fluid gesture handling",
        "Expo Continuous Native Generation (CNG)",
        "Local-first data sync patterns",
      ],
    },
  ],
};

export const projectsData: Project[] = [
  {
    slug: "phenson-lumber",
    title: "Phenson Lumber",
    category: "B2B & Retail Commerce Platform",
    year: "2026",
    role: "Full-stack product engineering",
    featured: true,
    order: 1,
    metric: {
      value: "2 Catalogs",
      label: "Furniture & Machinery",
    },
    summary:
      "Full-stack commerce platform and Supabase-backed admin dashboard for Phenson Lumber Furniture Co. Ltd in Accra, unifying custom furniture manufacturing, industrial woodworking machinery catalogs, and quote workflows.",
    url: "https://www.phensonlumber.com/",
    caseStudyUrl: "https://www.webaddict.me/projects/a84fc0e0-41f9-4e7c-8e4e-f57a4139bed6",
    stack: ["TanStack Start", "React 19", "TypeScript", "Tailwind CSS", "Supabase"],
    tone: "sand",
    challenge:
      "Phenson Lumber Furniture Co. Ltd (operating alongside Phenson Lumber Warehouse in Accra) serves two distinct audiences: homeowners and businesses commissioning custom furniture (wardrobes, bed frames, desks) and workshops sourcing industrial woodworking machinery like MJ-45 precision panel saws, sliding table saws, and edge-banding machines. They needed a unified digital storefront and internal operations portal to showcase both catalogs, capture structured quote requests, and keep stock and specs up to date.",
    approach: [
      "Architected a full-stack TanStack Start + React 19 application backed by Supabase PostgreSQL, storage, and role-based auth so the public storefront and internal operations share one strongly typed data layer.",
      "Structured separate browsing paths for custom furniture (/furniture) and industrial woodworking machinery & power tools (/machines), each with clear specs and an Add-to-Quote workflow tailored to Ghanaian B2B and retail buyers.",
      "Built a dedicated Supabase-powered admin dashboard enabling the Phenson Lumber team to manage furniture pieces, machinery listings, pricing/specs, imagery, and incoming customer quote requests in real time without developer intervention.",
      "Surfaced both Accra locations (Santa Maria showroom and Ablekuma Fan-Milk warehouse), direct WhatsApp/phone inquiry paths, and delivery/setup details to bridge online discovery with in-person workshop pickups.",
    ],
    outcome:
      "Delivered a fast, mobile-ready commerce platform and admin dashboard that unified Phenson Lumber's custom furniture and industrial machinery catalogs under one roof, streamlined quote intake for both Accra locations, and gave staff full self-service control over inventory and inquiries.",
    image:
      "https://cdn.sanity.io/images/wcfopvjq/production/6b182961f1b944c228e4be3b7654562dcd16df83-1376x768.jpg",
    imageAlt: "Phenson Lumber Furniture Co. Ltd web platform and admin dashboard",
  },
  {
    slug: "life-compass",
    title: "Life Compass",
    category: "Personal OS & developer productivity",
    year: "2025",
    role: "Product engineering & architecture",
    featured: true,
    order: 2,
    metric: {
      value: "100%",
      label: "Local-First Sync",
    },
    summary:
      "A comprehensive personal operating system tracking engineering goals, learning progress, financial metrics, and daily reflection habits.",
    url: "https://life-compass-rose.vercel.app",
    caseStudyUrl: "https://www.webaddict.me/projects/f5e40258-cc17-4637-b9aa-cc3f8293dab9",
    githubUrl: "https://github.com/malik825/life-compass",
    stack: ["React 19", "TanStack Start", "TypeScript", "Tailwind CSS", "Supabase", "Recharts"],
    tone: "navy",
    challenge:
      "Consolidating fragmented trackers (goals, learning hours, habit consistency, finance) into a single cohesive dashboard without cognitive overload.",
    approach: [
      "Structured modular tracking widgets with weekly review aggregation and habit consistency indicators.",
      "Implemented Supabase Row-Level Security and real-time syncing for daily evening check-ins.",
      "Built data visualization modules with Recharts to correlate learning time with project output.",
    ],
    outcome:
      "A centralized personal development dashboard empowering structured daily reflection and measurable long-term career progression.",
    image: "https://cdn.sanity.io/images/wcfopvjq/production/6a10ad3906f4470d7e4362b58f653d524ee153c7-3000x2000.png",
    imageAlt: "Life Compass personal operating system dashboard showing goals, habits, and analytics",
  },
  {
    slug: "incomeos",
    title: "IncomeOS",
    category: "Internal tool & personal finance OS",
    year: "2026",
    role: "Product engineering & architecture",
    order: 5,
    metric: {
      value: "Single Source",
      label: "Multi-Currency Math",
    },
    summary:
      "An internal finance and career operating system unifying opportunities, job applications, clients, projects, multi-currency revenue tracking, and structured weekly reviews in one workspace.",
    stack: [
      "TanStack Start",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Drizzle ORM",
      "Recharts",
      "Zod",
      "Vitest",
    ],
    tone: "ink",
    challenge:
      "Independent engineers and consultants often juggle spreadsheets for revenue, notes for job applications, and separate trackers for client pipelines and weekly priorities—causing numbers to drift across tools and making multi-currency income hard to reconcile.",
    approach: [
      "Centralized all financial calculations in a pure, unit-tested TypeScript module (src/lib/finance.ts) covering collected income, expected balances, recurring revenue, target gap, category breakdowns, and separate multi-currency totals so every screen agrees to the cent.",
      "Designed strict currency isolation rules where foreign-currency income is tracked and reported separately rather than silently converted, and partially paid balances never double-count already received funds.",
      "Unified six operational workflows (Opportunities, Job Applications, Clients, Projects, Revenue, and Weekly Review) inside one TanStack Start + React 19 + Supabase + Drizzle workspace with Zod validation and Recharts trend visualizations.",
      "Built a dedicated Weekly Review loop combining weekly tasks, time-allocation budgets (hours per track), revenue collected, and structured reflection prompts so financial tracking directly informs weekly execution.",
    ],
    outcome:
      "Built a production-grade internal operating system I actively run to manage freelance pipelines, recurring and one-time income across currencies, and weekly execution reviews from a single source of truth.",
    image:
      "https://cdn.sanity.io/images/wcfopvjq/production/78dd7efb35275b50dc7dfa61bff724253fe66758-1600x900.jpg",
    imageAlt: "IncomeOS workspace showing the Revenue dashboard and Weekly Review interface",
  },
  {
    slug: "sushi-craft",
    title: "Sushi Craft",
    category: "Restaurant & online ordering platform",
    year: "2024",
    role: "Full-stack engineering",
    order: 3,
    metric: {
      value: "0ms",
      label: "Optimistic Cart Lag",
    },
    summary:
      "An artisanal culinary storefront and online ordering platform featuring interactive menu curation, cart drawer management, and live order tracking.",
    url: "https://sushi-website-rust.vercel.app/meals",
    caseStudyUrl: "https://www.webaddict.me/projects/7b0bf854-b9c5-4034-8fd7-57dcdafa2576",
    githubUrl: "https://github.com/malik825/sushi-craft",
    stack: ["SvelteKit", "Svelte 5", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS"],
    tone: "ink",
    challenge:
      "Balancing rich visual motion and high-fidelity food presentation with immediate checkout response times and zero-latency cart updates.",
    approach: [
      "Architected state-driven order flows using Svelte 5 runes and SvelteKit server endpoints for instant transitions.",
      "Designed an administrative dashboard for real-time inventory management, menu reordering, and live order tracking.",
      "Optimized heavy culinary asset pipelines with responsive images and clean typographic hierarchy.",
    ],
    outcome:
      "A performant dining and e-commerce experience combining editorial food presentation with seamless cart-to-kitchen workflows.",
    image: "/images/sushi.png",
    imageAlt: "Sushi Craft online ordering storefront featuring artisanal sushi menu curation and cart flow",
  },
  {
    slug: "cylynk",
    title: "CyLynk",
    category: "SaaS & LMS platform",
    year: "2026",
    role: "Frontend, Technical SEO, Analytics & CRM Engineering",
    order: 4,
    metric: {
      value: "73.2K",
      label: "Google Impressions (0 -> 1.3K+/day)",
    },
    summary:
      "Frontend optimization, technical SEO overhaul, ad-blocker-safe PostHog + GA4 analytics, Directus CMS integration, and Zoho CRM/Flow automation for the CyLynk cybersecurity career & LMS platform.",
    url: "https://cylynk.com",
    caseStudyUrl: "https://www.webaddict.me/projects/b5e60098-3ceb-44bc-8cf4-7f2433946bb3",
    stack: ["Next.js", "TypeScript", "Directus", "PostHog", "GA4", "Technical SEO", "Zoho CRM / Flow"],
    tone: "ink",
    challenge:
      "After 6 months of near-zero organic Google visibility, CyLynk needed cleaner technical SEO, an authoritative editorial reading experience, ad-blocker-safe product analytics for a cybersecurity audience, and reliable CRM lead pipelines.",
    approach: [
      "Overhauled technical SEO: fixed conflicting robots.txt rules, added permanent 301 redirects for legacy Google Search Console URLs, standardized canonical slugs, and shipped server-side Directus blog pagination.",
      "Redesigned the blog hub (flagship banner + 3-column borderless grid) and editorial reading view (sticky nested TOC sidebar, grouped reference accordions, and technical artifact highlighting).",
      "Engineered a dual-channel PostHog + GA4 dispatcher with a Next.js /ingest reverse proxy to bypass browser ad-blockers, plus bot filtering for clean human-only leadership dashboards.",
      "Built end-to-end Zoho CRM, Zoho Flow, Zoho Analytics, and Zoho SalesIQ live chat pipelines with automated weekly leadership reporting.",
    ],
    outcome:
      "Scaled Google Search Console visibility from flatlined near-zero to 73.2K impressions (~1,300+ daily impressions and 10–11 peak daily clicks) within 5 months, achieved 74% blog scroll depth past halfway (beating 40–50% B2B EdTech benchmarks), lifted bot-filtered human signup conversion to 2.0%, and doubled weekly organic CRM leads.",
    image: "/images/cylynk-seo-breakout.png",
    imageAlt: "Google Search Console breakout chart showing CyLynk growing from near-zero to 73.2K impressions and 1.3K+ daily impressions",
  },
  {
    slug: "derivconnect",
    title: "DerivConnect",
    category: "Fintech & trade replication platform",
    year: "2024",
    role: "Full-stack & product engineering",
    featured: true,
    order: 5,
    metric: {
      value: "< 50ms",
      label: "Copier Latency",
    },
    summary:
      "An automated trade copying and account management platform linking Deriv MT5 broker accounts directly to master signal execution with real-time risk controls.",
    url: "https://derivconnect.live",
    stack: ["React", "TypeScript", "Tailwind CSS", "Deriv API", "Supabase"],
    tone: "rose",
    challenge:
      "Traders frequently missed manual trade signals due to execution delays and slippage, while managing multi-tier subscriptions and automated account replication without requiring client-side VPS setups was complex.",
    approach: [
      "Engineered a high-speed copier bridge interfacing with Deriv broker accounts to replicate trades in milliseconds without client VPS.",
      "Built member and administrative portals featuring automated checkout, risk-controlled lot sizing, and account connection status monitoring.",
      "Designed high-contrast, scannable editorial dashboards focused on performance transparency and capital protection.",
    ],
    outcome:
      "Delivered a seamless automated trade replication platform supporting active client connections with zero manual copy lag and robust subscription handling.",
    image: "/images/derivconnect.png",
    imageAlt: "DerivConnect automated trade replication dashboard and MT5 broker account copier interface",
  },
  {
    slug: "glovera",
    title: "Glovera",
    category: "Beauty booking & business platform",
    year: "2024",
    role: "Product engineering",
    order: 6,
    metric: {
      value: "2-Sided",
      label: "Marketplace Flow",
    },
    summary:
      "A booking and business management platform helping beauty professionals manage appointments, services and clients.",
    url: "https://glovera.beauty",
    caseStudyUrl: "https://www.webaddict.me/projects/26a2b978-cd37-42bd-ba81-fc1f8b272b3b",
    stack: ["Next.js", "React", "TypeScript"],
    tone: "rose",
    challenge:
      "Booking needed to feel effortless for clients while giving business owners real control over availability, services and staff.",
    approach: [
      "Designed a short, mobile-first booking flow with clear service and time selection.",
      "Built business-side tools for managing schedules and service menus.",
      "Focused on performance so pages load quickly on mobile connections.",
    ],
    outcome:
      "A booking experience shaped around both sides of the marketplace. Detailed results to be added.",
    imageAlt: "Glovera beauty booking and business management platform for appointments and services",
  },
  {
    slug: "urban-vault",
    title: "Urban Vault",
    category: "Commerce & retail operations platform",
    year: "2026",
    role: "Full-stack product engineering & architecture",
    order: 7,
    metric: {
      value: "End-to-End",
      label: "Storefront & Retail Ops",
    },
    summary:
      "A full-stack commerce and retail operations platform combining visual product search, QR/barcode tag generation and camera scanning, Paystack checkout, and a real-time admin suite for inventory, orders, customers, and analytics.",
    url: "https://urbanvaultgh.com",
    githubUrl: "https://github.com/malik825/urban-vault",
    stack: ["TanStack Start", "React 19", "TypeScript", "Tailwind CSS", "Supabase", "Paystack", "Recharts"],
    tone: "sand",
    challenge:
      "Urban Vault needed more than an online catalog: it required a unified commerce product connecting customer discovery, Paystack checkout, physical in-store barcode/QR workflows, and real-time back-office inventory, order, and customer operations.",
    approach: [
      "Engineered a full-stack TanStack Start, React 19, and Supabase architecture unifying the public storefront, customer accounts, and authenticated retail operations dashboard under one strongly typed data layer.",
      "Built visual product search, command-palette search, product comparison, wishlist, image magnifier, and referral tracking alongside Paystack checkout and transactional order emails.",
      "Implemented physical-to-digital retail operations with printable QR and barcode product tags, live camera barcode/QR scan lookup, and direct SKU lookup routes (/p/$sku).",
      "Delivered an end-to-end admin suite covering Recharts sales analytics, inventory control, order fulfillment, customer management, drag-and-drop sortable product galleries, and hero/category CMS settings.",
    ],
    outcome:
      "Delivered an end-to-end commerce and retail operations platform combining visual search, QR/barcode tag workflows, Paystack payments, and self-service inventory, order, and analytics management in a single codebase.",
    image: "/images/urban-vault.jpg",
    imageAlt: "Urban Vault full-stack commerce storefront and retail operations dashboard",
  },
  {
    slug: "tipsdeck",
    title: "A1-TipsDeck",
    category: "Sports analytics & prediction platform",
    year: "2026",
    role: "Full-stack product engineering & payment integration",
    order: 8,
    metric: {
      value: "GH₵29,330+",
      label: "verified revenue",
    },
    summary:
      "A subscription-based sports analytics and prediction platform delivering daily football insights, automated VIP membership tiers, and cross-border Ghana/Nigeria payment infrastructure.",
    url: "https://a1-tipsdeck.com",
    stack: ["React", "TypeScript", "Tailwind CSS", "Supabase", "Paystack", "Moolre"],
    tone: "navy",
    challenge:
      "Subscribers needed fast, scannable match insights on mobile, while the business needed reliable recurring access control and cross-border payment verification (Ghana Mobile Money/cards via Moolre & Paystack, plus Nigeria bank transfers) without manual bottlenecks.",
    approach: [
      "Engineered the end-to-end subscription and membership infrastructure, connecting automated access control to verified payment webhooks so paid users receive access even if their mobile browser drops mid-checkout.",
      "Integrated cross-border payment flows supporting Ghana (Moolre and Paystack for Mobile Money and cards) alongside Nigeria bank transfer verification, tracked inside a unified admin billing console.",
      "Designed data-dense fixture and probability views with aggressive caching so pages stay fast and legible on small screens during pre-kickoff traffic spikes.",
      "Separated publishing and package management workflows from the storefront so daily insights and VIP tiers can be shipped quickly without developer intervention.",
    ],
    outcome:
      "Launched with 94 paying subscribers and GH₵4,500 in the first 24 hours, growing to GH₵29,330 in verified revenue across 211 paid orders (62% Ghana Moolre, 38% Nigeria bank transfers) and 700 registered users with 733 VIP passes issued.",
    image: "/images/tipsdeck.png",
    imageAlt: "A1-TipsDeck sports analytics and prediction platform displaying match probabilities and membership tiers",
  },
  {
    slug: "classic-ventures",
    title: "Classic Ventures",
    category: "E-Commerce & Retail",
    year: "2026",
    role: "Full-stack product engineering",
    featured: true,
    order: 9,
    metric: {
      value: "+38%",
      label: "Mobile Conversion",
    },
    summary:
      "A modern Ghanaian fashion boutique platform serving customers nationwide with Paystack payments, WhatsApp concierge checkout, and instant inventory management.",
    url: "https://classicventures.store",
    githubUrl: "https://github.com/malik825/classic-ventures",
    stack: ["React 19", "TanStack Start", "TypeScript", "Tailwind CSS", "Supabase", "Paystack"],
    tone: "sand",
    challenge:
      "Balancing modern automated digital card payments with regional purchasing habits like Cash on Delivery and direct WhatsApp concierge ordering without inventory discrepancies.",
    approach: [
      "Engineered a dual-funnel checkout supporting instant Paystack Mobile Money/card transactions alongside one-click WhatsApp order routing.",
      "Architected Supabase PostgreSQL inventory schemas tracking size and color variants with sub-second catalog synchronization.",
      "Optimized mobile browsing with fast image pipelines, dynamic search filters, and an accessible shopping bag drawer.",
    ],
    outcome:
      "Increased mobile checkout conversion by 38% and reduced manual order processing time from 45 minutes to under two minutes.",
    image: "/images/classic-ventures.jpg",
    imageAlt: "Classic Ventures Ghanaian fashion boutique storefront with Paystack and WhatsApp checkout",
  },
  {
    slug: "smart-aura-tracker",
    title: "Smart Aura Tracker",
    category: "Fintech & SaaS",
    year: "2026",
    role: "Full-stack architecture & engineering",
    featured: true,
    order: 10,
    metric: {
      value: "$420/yr",
      label: "Average Waste Cut",
    },
    summary:
      "A recurring expense intelligence and subscription management platform tracking upcoming billing dates, cash burn rate, and eliminating zombie subscriptions.",
    url: "https://smartaura.app",
    caseStudyUrl: "https://www.webaddict.me/projects/4be8a32d-5b91-4aa0-a1e0-a52b4cf08e5d",
    githubUrl: "https://github.com/malik825/smart-aura-tracker",
    stack: ["React 19", "Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Stripe"],
    tone: "navy",
    challenge:
      "Modern users and businesses lose thousands annually to untracked auto-renewals, forgotten trial conversions, and fragmented payment methods with no unified visibility.",
    approach: [
      "Built multi-account subscription telemetry and recurring cost analytics with predictive billing calendar views.",
      "Engineered automated renewal notification queues alerting users 72 hours before charge execution.",
      "Created an interactive subscription audit dashboard calculating monthly and annual cash burn breakdown by category.",
    ],
    outcome:
      "Enabled active subscribers to identify and cancel an average of $420 in annual wasted subscriptions within their first week.",
    image: "/images/smart-aura-tracker.png",
    imageAlt: "Smart Aura Tracker recurring expense and subscription management dashboard with billing calendar",
  },
];

export const articlesData: Article[] = [
  {
    slug: "product-thinking-for-engineers",
    title: "Product thinking is an engineering superpower",
    topic: "Product",
    date: "2026-10-14",
    readingTime: "7 min",
    featured: true,
    image: "/images/articles/product-thinking.jpg",
    relatedProjectSlug: "life-compass",
    author: suleMalikAuthor,
    tags: ["Product Strategy", "System Design", "Engineering Craft"],
    excerpt:
      "Why understanding the commercial and human problem behind a ticket transforms you from a code executor into an invaluable product builder.",
    body: [
      "Most Jira tickets and linear issues describe a preconceived solution: 'Add a multi-select dropdown to the account billing tab' or 'Build a modal for manual data export.' But the best software engineering rarely starts with accepting the solution as written. It begins by asking what acute user frustration or business bottleneck triggered that request in the first place.",
      "When engineers deeply understand the user persona, customer acquisition funnel, and financial unit economics, their technical decisions fundamentally shift. Instead of spending three weeks engineering a complex, distributed database schema for an unproven hypothesis, a product-minded engineer asks: 'Can we validate customer demand with an automated Supabase trigger and a single indexed table today?'",
      "Product thinking is not about attending more committee meetings or writing PRDs. It is about technical stewardship. It means recognizing that every line of code committed is a liability that requires maintenance, security patches, and cognitive overhead. The highest-leverage engineering contribution is often identifying which 80% of a feature can be eliminated without compromising the core outcome.",
      "In daily practice, this means establishing a rhythm of proactive inquiry: asking product managers what metric defines success before starting implementation, instrumenting telemetry events alongside component states, and testing early preview branches against raw customer workflows.",
      "When engineers embrace product thinking, velocity compounds. Architecture discussions become grounded in customer value rather than theoretical purity, code reviews catch usability oversights before QA, and teams ship software that customers genuinely love.",
    ],
    sections: [
      {
        id: "the-solution-trap",
        title: "Escaping the preconceived solution trap",
        paragraphs: [
          "Most Jira tickets and Linear issues arrive pre-solved: 'Add a multi-select dropdown to the account billing tab' or 'Build a modal for manual data export.' But the best software engineering rarely starts with accepting the solution as written. It begins by asking what acute user frustration or business bottleneck triggered that request in the first place.",
          "When you interrogate the origin of a request, you frequently discover that the stakeholder asked for a bridge when they actually needed a tunnel — or simply a clearer signpost. Building the requested dropdown takes three days of edge-case handling; fixing the account billing default takes ten minutes of configuration.",
        ],
        callout: {
          label: "Rule of thumb",
          text: "Never write a single line of schema or UI code until you can explain in plain English what metric moves if this ticket succeeds.",
        },
      },
      {
        id: "code-as-liability",
        title: "Every committed line is ongoing liability",
        paragraphs: [
          "Junior engineers measure productivity in lines of code written; senior engineers measure leverage in lines of code deleted or avoided. Every new dependency, abstraction layer, and database column adds surface area for security vulnerabilities, bundle bloat, and cognitive friction for the next engineer.",
          "Product-minded engineering means recognizing that technical stewardship is commercial stewardship. Instead of spending three weeks designing a distributed caching cluster for an unverified feature, build the simplest version with a single indexed Supabase query, instrument PostHog analytics, and let customer usage prove whether horizontal scale is actually needed.",
        ],
        quote: "The highest-leverage engineering contribution is identifying which 80% of a feature can be eliminated without compromising the customer outcome.",
      },
      {
        id: "daily-cadence",
        title: "Establishing a product engineering cadence",
        paragraphs: [
          "In daily practice, this transformation requires three simple habits. First: pair with design early during wireframing to identify technical inflection points before high-fidelity mockups solidify. Second: instrument telemetry and error budgets alongside component states as part of your definition of done.",
          "Third: ship interactive preview deployments to stakeholders within 48 hours of starting a milestone. When design and product partners can touch real software with real data, feedback is immediate, misalignments dissolve, and the final release ships with zero surprises.",
        ],
        callout: {
          label: "Architectural Note",
          text: "Feature flags combined with staging preview URLs let you validate complex UX flows in production with select test users before declaring general availability.",
        },
      },
    ],
    takeaways: [
      "Always clarify the underlying customer problem before implementing the ticket's suggested solution.",
      "Code is an ongoing liability; the best engineering solutions often ship with minimal surface area.",
      "Telemetry, error budgets, and user analytics belong directly in your definition of done.",
      "Proactively demo interactive preview builds early to tighten feedback loops with design and product partners.",
    ],
  },
  {
    slug: "component-libraries-that-last",
    title: "Building component libraries that stand the test of time",
    topic: "Engineering",
    date: "2026-09-22",
    readingTime: "8 min",
    featured: false,
    image: "/images/articles/component-libraries.jpg",
    relatedProjectSlug: "cylynk",
    author: suleMalikAuthor,
    tags: ["Design Systems", "React 19", "TypeScript", "Accessibility"],
    excerpt:
      "Architectural principles for designing composable, tokenized UI systems that engineering teams actually love to use and extend.",
    body: [
      "Most enterprise component libraries die a slow, painful death through prop explosion. A button starts with four clean props: `variant`, `size`, `onClick`, and `children`. Within twelve months, feature pressure has mutated it into a 38-prop monster: `isSubmitting`, `hasRightIconBadge`, `forceUppercaseLabel`, `legacyTooltipBehavior`, and `customTrackingCategory`.",
      "The antidote to prop explosion is compound composition and headless primitives. By delegating accessibility and keyboard interaction mechanics to battle-tested primitives like Radix UI or React Aria, your design system can focus strictly on token orchestration, layout predictability, and semantic ergonomics.",
      "Design tokens must be layered into three distinct tiers: Global primitive tokens (raw palette values like `#0F172A`), Semantic alias tokens (`--surface-elevated`, `--text-muted`), and Component scoped tokens. When a redesign occurs, switching a semantic token instantly updates thousands of components across multiple repositories without a single breaking code refactor.",
      "Strict TypeScript typing is paramount, but types should guide rather than obstruct. Utilizing discriminated unions (`type ButtonProps = RegularButton | IconButton | SubmitButton`) provides developers with instantaneous autocompletion and compile-time guarantees, preventing impossible UI states before code ever reaches staging.",
      "Finally, treat your component library as an open-source product. Provide rich interactive documentation, visual regression testing via Playwright, and deprecation cycles that span multiple minor releases with clear codemods.",
    ],
    sections: [
      {
        id: "the-prop-explosion-trap",
        title: "The pathology of prop explosion",
        paragraphs: [
          "Most component libraries start with pure intentions: a clean Button component with four props: `variant`, `size`, `onClick`, and `children`. Within eighteen months, feature requests and emergency fixes mutate it into a 40-prop hydra: `isSubmitting`, `leftIcon`, `rightIconBadge`, `customTrackingKey`, `tooltipText`, and `forceUppercase`.",
          "Every added boolean prop multiplies the internal combinatorial branch paths that your tests and CSS must account for. When two booleans interact unexpectedly, you get visual regressions that only surface in edge-case production scenarios.",
        ],
        callout: {
          label: "Design Principle",
          text: "If a component requires more than 6 props to render a variation, decompose it into compound slots or headless primitives.",
        },
      },
      {
        id: "token-tiering",
        title: "Three-tier design token architecture",
        paragraphs: [
          "Resilient component libraries enforce strict token isolation across three distinct tiers. Tier 1: Global Primitives (raw hex codes, font weights, and spacing units like `slate-900: #0f172a`). Never consume Tier 1 tokens directly in components.",
          "Tier 2: Semantic Alias Tokens (`surface-canvas`, `text-primary`, `border-subtle`). These bind brand intent to primitive values and provide automatic dark mode support. Tier 3: Component-Scoped Tokens (`button-primary-bg: var(--accent)`). When your brand palette evolves, changing one Tier 2 token updates the entire system without editing component source code.",
        ],
        quote: "Good design systems don't constrain creative freedom; they eliminate decision fatigue on repetitive layout problems.",
      },
      {
        id: "headless-foundations",
        title: "Headless primitives and accessibility",
        paragraphs: [
          "Never attempt to write your own keyboard focus traps, ARIA live region announcers, or dropdown collision detection from scratch. Primitives like Radix UI, React Aria, and Base UI represent thousands of hours of accessibility audits across screen readers and operating systems.",
          "By building on top of headless primitives, your engineering team can dedicate 100% of their energy to typographic scale, micro-interactions, fluid animation curves, and domain-specific ergonomics.",
        ],
      },
    ],
    takeaways: [
      "Favor compound components and slot composition over adding boolean flags to monolithic components.",
      "Structure design tokens in three tiers: primitives, semantic aliases, and component scopes.",
      "Leverage headless accessibility foundations (Radix, React Aria) rather than reinventing keyboard focus traps.",
      "Enforce zero-breaking-change policies with automated visual regression tests and codemod migrations.",
    ],
  },
  {
    slug: "working-across-time-zones",
    title: "Shipping at full velocity across global time zones",
    topic: "Collaboration",
    date: "2026-08-18",
    readingTime: "5 min",
    featured: false,
    image: "/images/articles/working-across-timezones.jpg",
    relatedProjectSlug: "derivconnect",
    author: suleMalikAuthor,
    tags: ["Async Culture", "Remote Teams", "Documentation"],
    excerpt:
      "What building with distributed engineering teams taught me about asynchronous ownership, written clarity, and eliminating blockers.",
    body: [
      "Working across UTC offsets from San Francisco to London and Singapore quickly dismantles the illusion that synchronous meetings equal productive collaboration. When teammates are asleep during your working hours, a two-hour delay in answering a question can easily stall an entire sprint milestone.",
      "Asynchronous momentum requires shifting from conversational work to documented work. Every architecture decision, sprint kickoff, and API contract must be written down in clear, self-contained documents with explicit rationale and trade-offs. If a decision requires an hour-long meeting, it usually means the underlying problem statement has not been written with sufficient clarity.",
      "Pull requests become your primary communication medium. A stellar PR does not merely present a diff; it provides an executive summary of the change, links to linear tickets, embeds an interactive preview URL, and anticipates review questions with inline self-comments explaining complex algorithms.",
      "The most critical habit in distributed engineering is 'blocker elimination before sign-off.' Before concluding your work day, audit what teammates in subsequent time zones require to move forward. Provide PR review approvals, clarify API mock data, and leave concise progress summaries so work transitions seamlessly 24 hours a day.",
    ],
    sections: [
      {
        id: "the-async-shift",
        title: "The transition from conversational to documented work",
        paragraphs: [
          "In co-located offices, engineering teams lean on conversational shorthand: tap a colleague on the shoulder, sketch a database diagram on a whiteboard, and verbally agree on an API payload. When teammates operate across UTC-8, UTC+0, and UTC+8, this habit collapses into severe communication bottlenecks.",
          "High-velocity distributed engineering requires converting conversations into durable artifacts. Lightweight Architecture Decision Records (ADRs) capture the context, alternatives evaluated, and chosen path. New team members can onboard in days simply by reading the decision log.",
        ],
        callout: {
          label: "Team Convention",
          text: "If a technical topic requires more than 4 back-and-forth Slack messages, draft a 1-page markdown RFC with explicit acceptance criteria.",
        },
      },
      {
        id: "pull-request-craft",
        title: "Pull requests as executive summaries",
        paragraphs: [
          "A great pull request is not a raw code dump; it is an executive brief. It opens with the 'Why' (linking to the customer issue), explains the technical trade-offs considered, and embeds a 20-second video walkthrough or preview branch link.",
          "Author review comments are equally vital: by self-reviewing your PR and commenting on complex non-obvious algorithms before requesting team review, you answer 80% of reviewer questions in advance, shrinking review turnaround from days to hours.",
        ],
        quote: "Review turnaround time is the single strongest predictor of distributed engineering velocity.",
      },
      {
        id: "the-handoff-ritual",
        title: "The golden hour: pre-signoff unblocking",
        paragraphs: [
          "The final 30 minutes of a distributed engineer's workday should be dedicated to unblocking colleagues who are about to wake up. Clear pending PR reviews, publish mock contracts for downstream frontend engineers, and summarize work completed in a two-bullet Slack update.",
          "When every team member practices proactive handoff, the engineering machine operates continuously around the clock with zero friction.",
        ],
      },
    ],
    takeaways: [
      "Document the 'why' behind architectural decisions using lightweight Architecture Decision Records (ADRs).",
      "Treat pull request descriptions as public artifacts: include reproduction steps, video previews, and trade-off notes.",
      "Adopt an asynchronous-first mindset: meetings should be used for relationship building, not status reporting.",
      "Proactively unblock downstream teammates before ending your daily working hours.",
    ],
  },
  {
    slug: "zero-latency-realtime-web",
    title: "Crafting zero-latency realtime web architectures",
    topic: "Architecture",
    date: "2026-07-29",
    readingTime: "9 min",
    featured: false,
    image: "/images/articles/zero-latency-realtime.jpg",
    relatedProjectSlug: "tipsdeck",
    author: suleMalikAuthor,
    tags: ["WebSockets", "TanStack Query", "Supabase", "Performance"],
    excerpt:
      "Engineering high-throughput trading terminals and sports analytics platforms with sub-50ms render latency and zero layout shifts.",
    body: [
      "When building platforms like DerivConnect (multi-asset trading) and TipsDeck (live sports odds), standard request-response cycles fail immediately. Users expect price updates, order book movements, and probability shifts to reflect instantly with zero visual flicker and zero cumulative layout shift (CLS).",
      "The first architectural rule is decoupling socket event ingestion from the React render tree. If an active WebSocket pushes 120 market ticks per second, dispatching a React state update on every incoming message will rapidly saturate the JavaScript main thread and drop frame rates to single digits.",
      "Instead, buffer incoming ticks in a mutable, lightweight ring buffer outside of React state. Synchronize data into the render layer using a RAF loop (`requestAnimationFrame`) or React 19's `useTransition`, batching 60 updates into a single cohesive render pass. This guarantees a silky 60fps experience even during peak market volatility.",
      "For user-initiated actions—such as placing a trade, locking in a tip, or toggling an alert—implement optimistic UI updates with immediate rollback guards. Mutate TanStack Query cache synchronously, show the resulting state instantly, and roll back gracefully with a polite notification only in the rare event of upstream server rejection.",
      "Finally, engineer resilient reconnect backoff algorithms. When mobile devices switch from Wi-Fi to cellular data, WebSocket connections drop abruptly. A smart exponential jitter retry mechanism combined with cached state re-hydration ensures users never experience broken sessions.",
    ],
    sections: [
      {
        id: "socket-decoupling",
        title: "Decoupling socket ingestion from the React render tree",
        paragraphs: [
          "In financial trading terminals and live sports intelligence systems, WebSockets stream hundreds of payload packets per second. The most common novice mistake is calling `setState(event.data)` directly on every incoming socket message.",
          "Dispatching 120 React reconciliations per second starves the JavaScript main thread, causing missed user clicks, delayed scroll responses, and device heating. To maintain 60 FPS, decouple the transport layer from the view layer.",
        ],
        callout: {
          label: "Performance Architecture",
          text: "Ingest high-frequency packets into an external mutable RingBuffer, then flush updates to React on requestAnimationFrame (60Hz) using React 19 useTransition.",
        },
      },
      {
        id: "optimistic-mutations",
        title: "Optimistic UI mutations with surgical rollback",
        paragraphs: [
          "Users expect instant tactile feedback when placing a trade, submitting a prediction, or saving a preference. Waiting 250ms for a round-trip HTTP ACK makes modern web applications feel sluggish and unresponsive.",
          "With TanStack Query, mutate the cache synchronously inside `onMutate`, render the updated state immediately, and snapshot the previous cache context. If the server responds with a 4xx or 5xx status, revert the snapshot and notify the user with a subtle toast without breaking layout flow.",
        ],
        quote: "Sub-50ms optimistic feedback turns web applications into extensions of the user's nervous system.",
      },
      {
        id: "reconnection-resilience",
        title: "Network resilience with jittered backoff",
        paragraphs: [
          "Mobile networks fluctuate constantly when users traverse elevators, subway stations, or cellular towers. When a WebSocket drops, naive retry loops flood the edge server with thousands of simultaneous reconnect requests, creating a self-inflicted denial-of-service attack.",
          "Implement exponential backoff augmented with randomized full jitter (`t = min(cap, base * 2^attempt) + random()`). When the socket reconnects, rehydrate delta state using sequence IDs rather than fetching the entire database dataset.",
        ],
      },
    ],
    takeaways: [
      "Never map high-frequency socket events 1:1 to React component state; use external buffers batched via RAF.",
      "Implement optimistic mutations with automatic rollback to provide instant tactile feedback on user actions.",
      "Pre-allocate UI dimensions with explicit container sizing to maintain a Cumulative Layout Shift (CLS) score of 0.00.",
      "Design connection heartbeats with exponential jitter to prevent connection storms when networks recover.",
    ],
  },
  {
    slug: "the-editorial-web-and-creative-typography",
    title: "The return of the editorial web: Typography & restraint",
    topic: "Design & UX",
    date: "2026-05-12",
    readingTime: "6 min",
    featured: false,
    image: "/images/articles/editorial-web-typography.jpg",
    relatedProjectSlug: "classic-ventures",
    author: suleMalikAuthor,
    tags: ["Typography", "Design Engineering", "Aesthetics", "Web Craft"],
    excerpt:
      "Why generic SaaS sameness is fading, and how thoughtful typography, warm off-whites, and purposeful motion restore character to software.",
    body: [
      "Over the past decade, a monoculture swept digital product design. Every website adopted the exact same stark white background, generic blue CTA button, floating purple gradient orbs, and sterile sans-serif font. While these patterns made apps easy to template, they stripped the modern web of its soul, personality, and editorial dignity.",
      "The renaissance of the editorial web is a conscious rebellion against sameness. It draws inspiration from Swiss graphic design, classic print publications, and architectural restraint. It celebrates high-contrast serif typography for headings (such as Newsreader) paired with crisp, geometric grotesk typefaces for technical telemetry (such as Instrument Sans).",
      "Color palettes are shifting away from blinding `#FFFFFF` towards warm cream and sand foundations (`#FBF9F5`). This subtle reduction in contrast reduces eye strain during extended reading sessions and establishes an inviting, museum-grade canvas for showcasing engineering case studies.",
      "Motion in an editorial interface is not decorative noise; it is spatial storytelling. Subtle fade-ups and stagger sequences guide the reader's eye naturally through content hierarchy, while hairline borders and monospace metadata tags provide subtle structural scaffolding without visual clutter.",
    ],
    sections: [
      {
        id: "the-saas-monoculture",
        title: "The decline of the generic SaaS template",
        paragraphs: [
          "Between 2018 and 2024, digital design succumbed to an aesthetic monoculture. Every enterprise landing page converged on the same template: pure white `#FFFFFF` canvases, Inter or Roboto sans-serif fonts, purple gradient badges, and floating illustration squiggles.",
          "While this uniformity lowered barriers to launching MVPs, it turned software into an interchangeable utility. Products lost their brand identity, emotional resonance, and architectural dignity.",
        ],
        callout: {
          label: "Aesthetic Note",
          text: "Typography accounts for over 90% of web interface composition; deliberate font pairings communicate authority before words are even processed.",
        },
      },
      {
        id: "serif-counterpoint",
        title: "Editorial counterpoint: serif headlines and technical grotesks",
        paragraphs: [
          "The editorial resurgence pairs expressive, high-contrast serif typography (such as Newsreader or Playfair) for high-impact headlines with razor-sharp geometric grotesk typefaces (such as Instrument Sans) for navigational telemetry.",
          "This dynamic juxtaposition creates instant visual hierarchy: the serif invites reflective reading, while the monospace and sans-serif elements anchor the interface in rigorous technical craft.",
        ],
        quote: "Restraint is not the absence of design; it is the deliberate elimination of the non-essential to let craft breathe.",
      },
      {
        id: "chromatic-warmth",
        title: "Warm chromatic foundations and spatial motion",
        paragraphs: [
          "Replacing pure optical white with warm off-white and linen foundations (`#FBF9F5` or `#F7F5F0`) softens contrast and mimics the tactile quality of heavyweight print paper. Readers can spend 20 minutes engaging with long-form architectural essays without experiencing optical fatigue.",
          "Motion must act as an editorial guide rather than decorative spectacle. Subdued 200ms opacity fades and staggered entry reveals give content weight and intentionality.",
        ],
      },
    ],
    takeaways: [
      "Typography represents 90% of web design; invest in deliberate font pairing and vertical typographic rhythm.",
      "Warm off-white foundations evoke print editorial elegance and significantly reduce cognitive glare.",
      "Hairline borders (1px with 10-20% opacity) create crisp structure without heavy visual weight.",
      "Motion should serve spatial orientation and reading focus, never distract for superficial novelty.",
    ],
  },
  {
    slug: "dont-make-me-think-lessons-in-building-better-websites",
    title: "Don't Make Me Think: Lessons in Building Better Websites",
    topic: "Design & UX",
    date: "2026-11-26",
    readingTime: "10 min",
    excerpt:
      "I've been reading Steve Krug's Don't Make Me Think, and it's been interesting to look at websites from a different perspective. Some of the ideas seem obvious at first, but they make you question how you approach building interfaces. I wanted to share a few things that stood out to me and how they've shaped the way I think about building better websites.",
    body: [
      "I've been spending some time reading Don't Make Me Think: A Common Sense Approach to Web Usability by Steve Krug. It's one of those books that makes you pause and reconsider things you might have taken for granted, particularly when it comes to designing and building websites.",
      "As a frontend engineer, I spend a lot of time thinking about how applications are put together. I'm concerned with component architecture, state management, API integrations, performance and making sure everything works as expected. But I've also come to appreciate that getting the technical implementation right is only part of building a good product.",
      "Think about the last time you visited a website and struggled to find something that should have been relatively easy to locate. The website might have been functioning perfectly, but the experience of using it was another story. You had to figure things out, look around or spend more time than necessary trying to accomplish a simple task.",
      "That's the kind of experience this book challenges us to think about. It explores how people actually use websites and why the decisions we make when designing interfaces can either make their experience easier or introduce unnecessary friction.",
      "I wanted to explore some of the ideas that stood out to me while reading, reflect on how they relate to the websites and applications we build, and consider what they mean for me as a software engineer.",
    ],
    sections: [
      {
        id: "the-central-principle",
        title: "The central principle: Don't Make Me Think",
        paragraphs: [
          "One of the main ideas Steve Krug introduces in the book is captured in its title: Don't Make Me Think. At first, it sounds almost too obvious. Of course, nobody wants to struggle when using a website. But the more you consider what it means, the more you realise how many small design decisions can make an otherwise simple experience unnecessarily difficult.",
          "For Krug, a good website should be self-evident, or at least self-explanatory. When someone visits a page, they shouldn't have to spend much time figuring out what they're looking at, where they need to go or how to perform an action. The purpose of the interface should be reasonably clear from the beginning.",
          "This doesn't mean that every website has to be extremely simple or that users should never have to think. Some tasks naturally require attention and decision-making. The problem is introducing additional thinking that doesn't help people accomplish what they came to do. If someone has to stop and interpret an unclear button, guess what a navigation item means or figure out how to get back to where they were, the interface is creating friction.",
          "I find this particularly relevant to frontend development. It's possible to build an application with a well-structured codebase, reusable components and all the expected functionality, yet overlook how someone actually experiences the interface. We can know exactly how a feature works because we built it, but that knowledge doesn't automatically transfer to the person using it.",
          "For example, imagine visiting an online store to find a particular shirt. You shouldn't have to understand the store owner's internal product categories or guess which menu contains the item. The navigation, labels and overall presentation should make finding that product straightforward.",
          "That's the distinction I take from this principle: building something that works is important, but building something people can understand without unnecessary effort is equally important.",
        ],
        callout: {
          label: "Core Usability Law",
          text: "A website should make its purpose and available actions clear, rather than making users figure them out.",
        },
        quote: "A website should make its purpose and available actions clear, rather than making users figure them out.",
      },
      {
        id: "how-people-really-use-the-web",
        title: "How People Really Use the Web",
        paragraphs: [
          "One of the things Steve Krug points out is that people don't interact with websites in the way we might expect them to. When designing an interface, it's tempting to imagine someone carefully reading through the content, considering every available option and following the navigation exactly as we intended. In reality, that's rarely how things happen.",
          "People tend to scan web pages rather than read them word for word. They look for things that catch their attention, familiar words, headings and anything that seems relevant to what they're trying to accomplish. Once they find something that looks promising, they decide whether it's worth exploring further.",
          "Think about how you use a search engine. You probably don't read every result from beginning to end. You scan the titles and descriptions, looking for something that matches what you have in mind. The same behaviour happens when people visit websites. They're usually looking for something specific, whether that's a product, a service, an answer or a way to complete a task.",
          "This has some important implications for how we structure content and design interfaces. If everything on a page competes for attention, users have to work harder to identify what's important. A clear heading, meaningful labels, well-organised content and a sensible visual hierarchy can make a significant difference. They help people recognise relevant information without having to examine every element.",
          "I think this is something worth considering when building interfaces. We sometimes spend considerable time deciding how information should be presented from the developer's or designer's perspective, but we don't always ask how someone encountering the page for the first time will find what matters to them.",
          "A well-designed page doesn't necessarily need to make someone read more. It needs to make the important information easier to find. That means thinking carefully about what deserves attention, how content is grouped and whether the interface communicates its purpose clearly.",
          "Understanding that people scan rather than carefully read everything changes how we approach web design. Instead of expecting users to work through our carefully arranged content, we should organise that content around the way they naturally look for information.",
        ],
        callout: {
          label: "UI Pattern",
          text: "Don't design pages that depend on people reading everything. Use clear headings, meaningful labels, concise content and visual hierarchy to help users find what matters quickly.",
        },
        quote: "People don't visit websites to admire how much information we've put on a page. They visit because they're looking for something.",
      },
      {
        id: "we-satisfice",
        title: "We Don't Make Optimal Choices; We Satisfice",
        paragraphs: [
          "Another interesting point Krug makes is that people don't necessarily make the best possible choices when using websites. Instead, they often settle for the first option that looks reasonable and gets them closer to what they want. He describes this behaviour as satisficing.",
          "The idea is quite simple. When people visit a website, they usually have something specific in mind. They aren't necessarily interested in exploring every available option or comparing every detail before making a decision. They want to find something that works for them without spending too much time figuring things out.",
          "Consider someone shopping for a pair of shoes online. They might have a particular style or price range in mind. As they browse, they come across a product that looks suitable, matches their budget and has the features they need. There's a good chance they'll consider that option rather than continue searching through dozens of other products just to find something marginally better.",
          "This behaviour is worth thinking about when designing websites. If users tend to settle for the first reasonable option they encounter, the way we organise and present information becomes particularly important. Important options shouldn't be buried under confusing navigation, unclear labels or unnecessary steps.",
          "For example, if someone visits an e-commerce website looking for men's shirts, making them navigate through several unrelated categories before finding the products they want introduces unnecessary effort. A clear category structure and recognisable labels make it easier for them to identify a suitable option.",
          "I find this interesting because it challenges the assumption that users will always explore an interface thoroughly. We might spend time building several features, filters and navigation options, expecting people to discover and use them all. But having those features available doesn't mean users will necessarily look for them.",
          "It also makes me think differently about how we prioritise information. If people are likely to make decisions based on what they notice first, then the visibility and clarity of important information matter. We should make relevant options easy to recognise rather than assuming users will search extensively to find them.",
          "Ultimately, the goal isn't to force people to examine every available option. It's to make it easier for them to recognise a reasonable path towards what they're trying to accomplish.",
        ],
        callout: {
          label: "Decision Architecture",
          text: "Don't assume users will explore every option you've provided. Make the most relevant information, choices and actions easy to find and understand.",
        },
        quote: "People don't always search for the best option. Often, they choose the first one that makes sense.",
      },
      {
        id: "people-muddle-through",
        title: "People Muddle Through",
        paragraphs: [
          "One of the more interesting observations in Don't Make Me Think is that people often continue using websites even when they don't fully understand how they work. Instead of stopping to figure out the logic behind an interface, they try different things until they find a way to accomplish what they came for. Krug describes this behaviour as muddling through.",
          "It's easy to assume that users will take the time to understand an interface before interacting with it. As developers, we know how the different parts of an application are connected, why certain buttons are positioned where they are and what happens when someone performs a particular action. But someone visiting the website for the first time doesn't have that background knowledge.",
          "They don't necessarily know how the application was designed or what the developer intended. They see what's on the screen and make decisions based on what seems familiar or useful. If a button looks clickable, they might click it. If a label is unclear, they might guess what it means. If one approach doesn't work, they may simply try another.",
          "Consider a website with an unfamiliar navigation structure. Rather than spending time understanding how the navigation is organised, someone might click through different options until they eventually find the page they're looking for. They may complete their task successfully, but that doesn't mean the navigation was particularly easy to use.",
          "This is something I think we should pay attention to when building applications. Just because users manage to complete a task doesn't necessarily mean the experience was good. They might have found their way around despite the interface rather than because of it.",
          "There's also an important distinction between an interface that users can eventually figure out and one that communicates clearly from the beginning. We shouldn't rely on people experimenting with buttons, guessing the meaning of labels or remembering complicated steps just to perform ordinary tasks.",
          "For me, this reinforces the importance of making interfaces predictable and familiar. Buttons should communicate their purpose, navigation should follow understandable patterns, and interactions should behave in ways people can reasonably anticipate.",
          "The goal shouldn't simply be to build something that users can eventually figure out. It should be to reduce the amount of figuring out they need to do in the first place.",
        ],
        callout: {
          label: "Design implication",
          text: "Don't assume that users understand your interface just because they manage to use it. Make interactions clear, predictable and easy to recognise instead of relying on trial and error.",
        },
        quote: "Users finding their way through an interface doesn't necessarily mean we've made it easy to use.",
      },
      {
        id: "designing-understandable-interfaces",
        title: "Designing Interfaces People Can Understand",
        paragraphs: [
          "Understanding how people use the web is one thing; using that understanding to make better design decisions is another. If users scan pages, make quick decisions and sometimes rely on trial and error, then we need to think carefully about how our interfaces communicate.",
          "An interface shouldn't require someone to understand the thinking behind its design before they can use it. The purpose of a button, the meaning of a label and the relationship between different elements should be reasonably clear from what the user sees.",
          "Consider a simple registration form. If someone encounters a field labelled \"Identifier\" without any explanation, they may have to stop and work out what information is expected. Is it an email address, a username or something else? A label such as \"Email address\" communicates the expectation much more clearly. It's a small decision, but it removes an unnecessary question from the user's experience.",
          "The same applies to buttons and navigation. Labels such as \"Continue\", \"Save changes\" and \"View orders\" give people a better idea of what will happen when they interact with an element. Vague labels can leave users guessing, particularly when the surrounding context doesn't provide enough information.",
          "Visual presentation also plays an important role. When related information is grouped together, headings establish a clear hierarchy, and important actions are easy to distinguish, people can understand a page more quickly. These decisions help users make sense of the interface without having to examine every element individually.",
          "I think this is particularly important in applications with several features and complex workflows. A dashboard, for example, can contain a lot of information, but that doesn't mean everything needs to compete for attention. The design should help users distinguish between the information they need immediately and the details they can explore when necessary.",
          "For me, this is a useful way to think about frontend development. Reusable components and consistent styling are valuable, but they should also contribute to a coherent experience. A button shouldn't communicate one thing on one page and behave differently on another without a good reason. Consistency helps people build familiarity with an application.",
          "Ultimately, designing an understandable interface means making deliberate decisions about language, layout, hierarchy and interaction. The goal is not simply to make everything look organised. It's to make the experience easier for someone who has never seen the interface before.",
        ],
        callout: {
          label: "Design principle",
          text: "Every element in an interface communicates something. Make sure its language, appearance and behaviour help users understand what it does and what is expected of them.",
        },
        quote: "A good interface doesn't make users learn how it works before they can get things done.",
      },
      {
        id: "navigation-visual-hierarchy-and-conventions",
        title: "Navigation, Visual Hierarchy and Conventions",
        paragraphs: [
          "One thing that becomes increasingly clear when thinking about usability is that people shouldn't have to work out how a website is organised every time they visit it. They need to be able to recognise where they are, understand what is available and find their way to the information or actions they're looking for.",
          "Navigation plays a significant role in making this possible. It provides a sense of direction and helps users understand how the different parts of a website relate to one another. When navigation is poorly organised or uses unfamiliar labels, people have to spend additional time figuring out where to go.",
          "Visual hierarchy is equally important. Not everything on a page deserves the same level of attention. Headings, navigation links, buttons and supporting information should have a clear relationship that helps people distinguish what matters most. When everything looks equally important, users have to do more work to determine where to focus.",
          "Another interesting aspect is the importance of conventions. People become familiar with certain patterns as they use websites. They generally expect the logo to take them back to the homepage, navigation links to be recognisable, and buttons to look and behave like interactive elements. These conventions make websites easier to understand because users don't have to learn an entirely new way of interacting with every site they visit.",
          "This doesn't mean there's no room for creativity in web design. It simply means that creative decisions should not come at the expense of usability. Changing familiar patterns without a clear reason can introduce confusion, especially when users have no indication of how the new interaction works.",
          "As someone who builds websites, I find this particularly relevant when making decisions about navigation, layouts and reusable interface components. It's easy to become focused on making an interface look different or visually interesting, but those decisions should still support the user's ability to understand and navigate the product.",
          "A good website should give people a sense of direction. They shouldn't have to keep wondering where they are, how they got there or where they need to go next. The more familiar and consistent the experience feels, the less effort people need to spend navigating it.",
        ],
        callout: {
          label: "Design principle",
          text: "Use familiar navigation patterns, clear visual hierarchy and consistent conventions. Help people understand where they are and how to get where they want to go.",
        },
        quote: "Good navigation gives people a sense of direction without making them work for it.",
      },
      {
        id: "a-few-things-ill-look-at-differently",
        title: "A Few Things I'll Look at Differently",
        paragraphs: [
          "What I've found interesting about Don't Make Me Think is how it challenges some of the assumptions we can easily make when building websites. We spend time thinking about how an application should work, how its components should fit together and how its features should be implemented. But it's just as important to consider how someone experiences the result.",
          "A website can be technically sound and still be difficult to use. Its features might work exactly as intended, its pages might load quickly, and its design might look impressive. Yet, if people have to keep guessing what things mean, where to go or what to do next, something important is missing.",
          "The ideas we've explored have reminded me that usability isn't something to think about only after the development work is finished. It should influence the decisions we make throughout the process, from how we organise information and choose labels to how we structure navigation and implement interactions.",
          "As a frontend engineer, I want to be more deliberate about looking beyond whether a feature works. Does it make sense to someone encountering it for the first time? Is the next step clear? Are we following familiar patterns where they help, and are we introducing complexity only when there's a good reason?",
          "These are questions worth asking while building, not just when something goes wrong.",
          "I'm still exploring the book, but these early ideas have already given me a useful perspective to carry into my work: building a good website isn't just about making the technology work. It's also about making the experience make sense to the people using it.",
        ],
        callout: {
          label: "Takeaway reflection",
          text: "Building a good website isn't just about making the technology work. It's also about making the experience make sense to the people using it.",
        },
        quote: "Usability isn't something to think about only after the development work is finished — it shapes every line of code we write.",
      },
    ],
    takeaways: [
      "Good design eliminates unnecessary cognitive friction; interfaces should be immediately self-evident.",
      "Users scan web pages rather than reading word-for-word; visual hierarchy must guide the eye.",
      "People satisfice by choosing the first reasonable option instead of calculating the optimal choice.",
      "Users muddling through an interface to complete a task does not mean the user experience was intuitive.",
      "Visual hierarchy, clear labels, and predictable conventions give users immediate direction without mental strain.",
      "Usability isn't a final polish phase; it is an architectural discipline from the very first component.",
    ],
    tags: ["Usability", "Product Thinking", "Design Systems", "Web Architecture"],
    author: suleMalikAuthor,
  },
];

export const experienceData: Experience[] = [
  {
    period: "Present",
    role: "Frontend Engineer & Digital Content Engineer",
    org: "LynkGroup",
    note: "Building and improving digital products, including the CyLynk LMS, while contributing to frontend engineering, SEO, web analytics and product analytics across company platforms.",
  },
  {
    period: "Independent",
    role: "Product Engineer",
    org: "Independent Projects",
    note: "Taking digital products from ideas to implementation, building SaaS platforms, e-commerce experiences and subscription products. Responsible for technical direction, architecture, development and integrations.",
  },
  {
    period: "Previously",
    role: "Frontend Engineer",
    org: "Amalitech / Product Teams",
    note: "Developed frontend applications and customer-facing features, collaborating with designers, backend engineers and other team members to deliver practical digital experiences.",
  },
];

export const testimonialsCopy: TestimonialsCopy = {
  eyebrow: "Testimonials",
  heading: "Trusted by founders and product teams",
  subheading: "Notes from clients and partners on shipping commerce storefronts, subscription platforms, and internal tools.",
  caseStudyLabel: "View case study",
};

export const testimonialsData: Testimonial[] = [
  {
    id: "classic-ventures",
    name: "Classic Ventures Team",
    role: "Founder & Managing Director",
    company: "Classic Ventures",
    quote:
      "Sule turned our boutique catalog into a fast mobile storefront that fits how customers actually buy in Ghana. Pairing Paystack checkout with direct WhatsApp order routing cut our manual order handling down to minutes.",
    projectSlug: "classic-ventures",
    order: 1,
  },
  {
    id: "urban-vault",
    name: "Urban Vault Team",
    role: "Operations & E-Commerce Lead",
    company: "Urban Vault",
    quote:
      "He brought real discipline to our storefront architecture—clean product presentation, instant catalog filtering, and a checkout flow our team can maintain cleanly as new collections drop.",
    projectSlug: "urban-vault",
    order: 2,
  },
  {
    id: "a1-tipsdeck",
    name: "A1-TipsDeck Team",
    role: "Product & Growth Lead",
    company: "A1-TipsDeck",
    quote:
      "Presenting dense daily match analytics on mobile without clutter was our hardest problem. Sule delivered a fast, reliable subscription platform where members scan predictions and manage tiers effortlessly.",
    projectSlug: "tipsdeck",
    order: 3,
  },
];

export class StaticContentProvider implements ContentProvider {
  async getSite(): Promise<SiteConfig> {
    return siteConfig;
  }

  async getProjects(): Promise<Project[]> {
    return [...projectsData].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }

  async getProject(slug: string): Promise<Project | undefined> {
    return projectsData.find((p) => p.slug === slug);
  }

  async getArticles(): Promise<Article[]> {
    return articlesData;
  }

  async getArticle(slug: string): Promise<Article | undefined> {
    return articlesData.find((a) => a.slug === slug);
  }

  async getExperience(): Promise<Experience[]> {
    return experienceData;
  }

  async getTestimonials(): Promise<Testimonial[]> {
    return [...testimonialsData].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }

  async getAbout(): Promise<AboutContent> {
    return aboutContent;
  }
}
