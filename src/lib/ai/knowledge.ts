import { projectsData, experienceData, siteConfig } from "@/content/providers/static";

export function answerFromKnowledgeBase(query: string): string {
  const q = query.toLowerCase().trim();

  // 1. Simple greetings
  if (
    q === "hello" ||
    q === "hi" ||
    q === "hey" ||
    q.startsWith("hello ") ||
    q.startsWith("hi ") ||
    q.startsWith("hey ") ||
    q === "good morning" ||
    q === "good afternoon" ||
    q === "good evening"
  ) {
    return (
      `Hello! Great to meet you. I'm Sule Malik's portfolio assistant.\n\n` +
      `Sule is a software engineer who builds websites, online stores, and web/mobile apps for businesses and product teams.\n\n` +
      `How can I help? You can ask about:\n` +
      `- **Projects he has built** (Phenson Lumber, Classic Ventures, Urban Vault, A1-TipsDeck, Life Compass)\n` +
      `- **Building a website or app for your business**\n` +
      `- **Pricing, timelines, and how working together works**\n` +
      `- **Hiring Sule or reaching out directly**`
    );
  }

  // 1.2. About Sule / Bio summary
  if (
    q.includes("who is sule") ||
    q.includes("who are you") ||
    q.includes("about sule") ||
    q.includes("tell me about yourself") ||
    q.includes("introduce") ||
    q === "about"
  ) {
    return (
      `Sule Malik is a software engineer based in Asante Mampong, Ghana.\n\n` +
      `He helps founders, businesses, and product teams turn ideas into fast, reliable websites, online stores, and web/mobile apps — focusing on tools that are easy for real people to use.\n\n` +
      `- **What he builds**: Business websites, online stores (with payments like Paystack & Mobile Money), dashboards, and custom apps.\n` +
      `- **How he works**: Clear communication from day one, practical solutions without overcomplicating things, and seeing projects through to launch.\n\n` +
      `You can read more about his story on the **[About Page](/about)**.`
    );
  }

  // 1.5. Things Sule enjoys learning & active exploration
  if (
    q.includes("learn") ||
    q.includes("explor") ||
    q.includes("study") ||
    q.includes("studying") ||
    q.includes("curiosity") ||
    q.includes("curiosities") ||
    q.includes("research") ||
    q.includes("enjoy learning") ||
    q.includes("what are you learning") ||
    q.includes("what is sule learning") ||
    q.includes("what does sule enjoy learning") ||
    q.includes("aeo") ||
    q.includes("geo") ||
    q.includes("aoe") ||
    q.includes("goe")
  ) {
    return (
      `Sule is passionate about continuous learning and keeping his craft ahead of the curve. He is currently actively exploring 5 core areas:\n\n` +
      `1. **AI & Agentic Engineering (AI / A1)**: Integrating Large Language Models, streaming chunk protocols (Vercel AI SDK), model context protocols (MCP), and deterministic fallbacks into product workflows so AI interactions feel snappy and reliable.\n` +
      `2. **Product Analytics & Telemetry**: Designing semantic event taxonomies, measuring conversion funnels, and analyzing retention curves with tools like PostHog and Mixpanel to guide architectural decisions with user telemetry.\n` +
      `3. **Technical & Structural SEO**: Deepening web visibility through automated Schema.org JSON-LD microdata, semantic document structures, and green-tier Core Web Vitals (sub-1.2s LCP, zero layout shifts).\n` +
      `4. **AEO & GEO (Answer & Generative Engine Optimization)**: Optimizing content discovery for AI synthesis engines like ChatGPT Search, Perplexity, and Google AI Overviews using citation grounding and entity mapping.\n` +
      `5. **Advanced React Native & 60fps Craft**: Perfecting fluid gesture choreography with React Native Gesture Handler, UI-thread worklets via Reanimated 3, and offline-first local data synchronization.\n\n` +
      `You can also read more about these on the **[About Page](/about)**!`
    );
  }

  // 2. Pricing, cost, rates, quotes
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("rate") ||
    q.includes("quote") ||
    q.includes("budget") ||
    q.includes("how much") ||
    q.includes("fee")
  ) {
    const isEcommerce =
      q.includes("ecommerce") || q.includes("e-commerce") || q.includes("store") || q.includes("shop");
    const intro = isEcommerce
      ? `The cost of an online store depends on what you need — for example, how many products you're selling, whether you need online payments (like Paystack, cards, or Mobile Money), and whether you want an admin dashboard to manage orders and stock yourself.`
      : `Pricing depends on what you're building, how many features it needs, and how soon you'd like to launch.`;

    return (
      `${intro}\n\n` +
      `Sule usually works in two simple ways:\n\n` +
      `- **Fixed project price**: You agree on the features, timeline, and total cost upfront before work starts — no surprises.\n` +
      `- **Monthly or weekly support**: Ongoing help to improve an existing website or app as your business grows.\n\n` +
      `For a quick, honest estimate tailored to your idea, share a few lines on the **[Contact Page](/contact)** or email [${siteConfig.email}](mailto:${siteConfig.email}) — Sule typically replies within 1 business day.`
    );
  }

  // 3. Building a website, app, business inquiries, client requests (e.g. farm, store, company)
  if (
    q.includes("website") ||
    q.includes("web site") ||
    q.includes("app") ||
    q.includes("build") ||
    q.includes("make") ||
    q.includes("create") ||
    q.includes("develop") ||
    q.includes("farm") ||
    q.includes("pautry") ||
    q.includes("poultry") ||
    q.includes("chicken") ||
    q.includes("livestock") ||
    q.includes("agriculture") ||
    q.includes("agro") ||
    q.includes("store") ||
    q.includes("shop") ||
    q.includes("ecommerce") ||
    q.includes("e-commerce") ||
    q.includes("business") ||
    q.includes("client") ||
    q.includes("product") ||
    q.includes("landing page") ||
    q.includes("redesign")
  ) {
    return (
      `Yes — Sule builds clean, fast websites and online stores designed to help businesses win customers and handle orders smoothly.\n\n` +
      `Depending on what your business needs, that can include:\n\n` +
      `- **Clear product or service pages** that load fast and look great on phones.\n` +
      `- **Easy ways for customers to buy or reach out** — online payments (cards & Mobile Money), quote requests, or WhatsApp ordering.\n` +
      `- **Simple admin controls** so your team can update products, prices, and inquiries without needing a developer.\n\n` +
      `You can see real examples like **[Phenson Lumber](/work/phenson-lumber)** and **[Classic Ventures](/work/classic-ventures)**, or share your idea on the **[Contact Page](/contact)** for a quick estimate.`
    );
  }

  // 4. Tech stack & skills
  if (
    q.includes("stack") ||
    q.includes("tech") ||
    q.includes("language") ||
    q.includes("framework") ||
    q.includes("skills") ||
    q.includes("tools")
  ) {
    return (
      `Sule's technical skills and engineering depth span across the modern stack:\n\n` +
      `- **Frontend Development**: React, Next.js, Angular, TypeScript, JavaScript, React Native (Expo), Tailwind CSS, TanStack Query & Router\n` +
      `- **Backend & Data**: Node.js, Express, Supabase, PostgreSQL, MongoDB, REST APIs, GraphQL, Authentication & API Integration\n` +
      `- **Tools & Practices**: Git & GitHub, Vercel, Responsive Design, Performance Optimization, State Management, Component Architecture\n\n` +
      `Explore detailed capabilities and operating principles on the **[About Page](/about)**.`
    );
  }

  // 5. Classic Ventures project
  if (q.includes("classic ventures") || q.includes("classic-ventures") || q.includes("fashion") || q.includes("paystack")) {
    const cv = projectsData.find((p) => p.slug === "classic-ventures");
    return (
      `**Classic Ventures — Ghanaian Fashion Boutique & Dual-Funnel E-Commerce**\n\n` +
      `- **Role**: ${cv?.role ?? "Full-stack product engineering"}\n` +
      `- **Stack**: React 19, TanStack Start, TypeScript, Tailwind CSS, Supabase, Paystack\n` +
      `- **Challenge**: Balancing automated Paystack card/Mobile Money checkout with Cash on Delivery and WhatsApp concierge ordering without inventory drift.\n` +
      `- **Key Outcome**: Delivered a fast mobile storefront supporting Paystack, Mobile Money, Cash on Delivery, and WhatsApp order confirmation.\n\n` +
      `Read the complete case study on the [Classic Ventures project page](/work/classic-ventures).`
    );
  }

  // 6. Life Compass project
  if (q.includes("life compass") || q.includes("compass") || q.includes("tracker") || q.includes("productivity")) {
    const lc = projectsData.find((p) => p.slug === "life-compass");
    return (
      `**Life Compass — Personal OS & Developer Productivity Dashboard**\n\n` +
      `- **Role**: ${lc?.role ?? "Product engineering & architecture"}\n` +
      `- **Stack**: React 19, TanStack Start, TypeScript, Tailwind CSS, Supabase, Recharts\n` +
      `- **Challenge**: Consolidating fragmented trackers (goals, learning hours, habit consistency, finance) into a single cohesive dashboard without cognitive overload.\n` +
      `- **Key Outcome**: Modular tracking widgets with weekly review aggregation, Supabase RLS, and real-time syncing.\n\n` +
      `Read the complete case study on the [Life Compass project page](/work/life-compass).`
    );
  }

  // 7. Sushi Craft project
  if (q.includes("sushi") || q.includes("sushi craft") || q.includes("omakase") || q.includes("restaurant")) {
    const sc = projectsData.find((p) => p.slug === "sushi-craft");
    return (
      `**Sushi Craft — Omakase Dining & Table Reservation System**\n\n` +
      `- **Role**: ${sc?.role ?? "Frontend engineering & UI craft"}\n` +
      `- **Stack**: Next.js 15, TypeScript, Tailwind CSS, Motion, Radix UI\n` +
      `- **Key Outcome**: An immersive editorial dining portal with real-time seat slot selection, multi-course pairing guides, and fluid menu animations.\n\n` +
      `Read the complete case study on the [Sushi Craft project page](/work/sushi-craft).`
    );
  }

  // 8. DerivConnect project
  if (q.includes("deriv") || q.includes("trading") || q.includes("derivconnect") || q.includes("fintech")) {
    const dc = projectsData.find((p) => p.slug === "derivconnect");
    return (
      `**DerivConnect — Multi-Asset Trading Terminal**\n\n` +
      `- **Role**: ${dc?.role ?? "Full-stack engineering & real-time systems"}\n` +
      `- **Stack**: React, TypeScript, WebSockets, Tailwind CSS, lightweight-charts\n` +
      `- **Key Outcome**: High-throughput tick processing with sub-50ms render latency, resilient connection recovery, and customizable charting workspaces.\n\n` +
      `Read the complete case study on the [DerivConnect project page](/work/derivconnect).`
    );
  }

  // 9. TipsDeck project
  if (q.includes("tipsdeck") || q.includes("sports") || q.includes("tips") || q.includes("football") || q.includes("prediction")) {
    const td = projectsData.find((p) => p.slug === "tipsdeck");
    return (
      `**TipsDeck — Sports Analytics & Prediction Platform**\n\n` +
      `- **Role**: ${td?.role ?? "Full-stack & product engineering"}\n` +
      `- **Stack**: React, TypeScript, Tailwind CSS, Supabase, Stripe\n` +
      `- **Challenge**: Delivering real-time sports probability models and data-dense fixtures without layout shifts or cognitive clutter, coupled with automated subscription access control.\n` +
      `- **Key Outcome**: High-density match insight cards optimized for quick mobile scanning with automated membership activation.\n\n` +
      `Read the complete case study on the [TipsDeck project page](/work/tipsdeck).`
    );
  }

  // 10. Projects general
  if (q.includes("project") || q.includes("work") || q.includes("portfolio") || q.includes("case stud")) {
    const list = projectsData
      .map((p) => `- **${p.title}** (${p.year}) — ${p.category} [${p.stack.slice(0, 3).join(", ")}] — [View Case Study](/work/${p.slug})`)
      .join("\n");
    return (
      `Sule has engineered high-impact products across mobile, fintech, and developer tooling:\n\n${list}\n\n` +
      `You can explore in-depth technical case studies on the [Work](/work) page, complete with architectural challenges and outcomes.`
    );
  }

  // 11. Experience, career & background
  if (
    q.includes("experience") ||
    q.includes("background") ||
    q.includes("career") ||
    q.includes("resume") ||
    q.includes("job") ||
    q.includes("history")
  ) {
    const exp = experienceData
      .map((e) => `- **${e.role}** at ${e.org} (${e.period}): ${e.note}`)
      .join("\n");
    return (
      `**Career Summary**\n\n${exp}\n\n` +
      `Sule specializes in bridging design and product engineering—translating intricate business requirements and design intent into robust, accessible, 60fps applications.`
    );
  }

  // 12. Philosophy & approach
  if (q.includes("philosophy") || q.includes("approach") || q.includes("values") || q.includes("how do you work")) {
    return (
      `**Engineering Philosophy**\n\n` +
      `*“Think deeply. Build intentionally. Ship thoughtfully.”*\n\n` +
      `1. **Clarity over cleverness**: Write maintainable, self-documenting code with crisp domain models.\n` +
      `2. **Performance as a feature**: Optimize Core Web Vitals, reduce layout shifts, and design responsive interactions that feel native.\n` +
      `3. **Design precision**: Zero tolerance for sloppy spacing, broken contrasts, or awkward layout jumps. Motion should support storytelling, never distract.`
    );
  }

  // 13. Availability, hiring & contact
  if (
    q.includes("hire") ||
    q.includes("available") ||
    q.includes("role") ||
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("freelance") ||
    q.includes("open to")
  ) {
    return (
      `Yes — Sule is open to full-time software engineering roles as well as select freelance and client projects.\n\n` +
      `- **Email**: [${siteConfig.email}](mailto:${siteConfig.email})\n` +
      `- **Based in**: ${siteConfig.location} (works remotely with teams worldwide)\n` +
      `- **Next step**: Send a quick note via the **[Contact Page](/contact)** or connect on [LinkedIn](${siteConfig.linkedin}).`
    );
  }

  // 14. Location, timezone & remote work
  if (
    q.includes("where") ||
    q.includes("location") ||
    q.includes("timezone") ||
    q.includes("remote") ||
    q.includes("relocate")
  ) {
    return (
      `Sule is based in **${siteConfig.location}** (GMT / UTC+0) and works remotely with clients and teams across Ghana, Europe, North America, and beyond.\n\n` +
      `- **Get in touch**: Send a note on the **[Contact Page](/contact)** or connect on [LinkedIn](${siteConfig.linkedin}).`
    );
  }

  // 15. Intelligent dynamic fallback (acknowledges the query without repeating the static intro)
  return (
    `Thanks for asking! I'm best at answering questions about Sule's projects, background, and how to work with him — and Sule would be glad to answer your specific question directly.\n\n` +
    `- **Start a project or ask for an estimate**: Use the **[Contact Page](/contact)** or email [${siteConfig.email}](mailto:${siteConfig.email}).\n` +
    `- **Browse recent work**: See real client websites and apps on the **[Work](/work)** page.`
  );
}
