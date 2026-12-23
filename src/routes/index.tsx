import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import portrait from "@/assets/profile.webp";
import portraitMobile from "@/assets/profile-mobile.webp";
import { Page } from "@/components/site/Layout";
import { PortraitCarousel } from "@/components/site/PortraitCarousel";
import { HorizontalShowcase } from "@/components/site/HorizontalShowcase";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { HomeSkeleton } from "@/components/site/Skeletons";
import { TestimonialsSection } from "@/components/site/TestimonialsSection";
import { getExperience, getProjects, getSite, getTestimonials } from "@/content";
import { getTechIcon } from "@/components/icons/TechIcons";
import { ProjectScopeWidget } from "@/components/site/ProjectScopeWidget";
import { CraftLensShowcase } from "@/components/site/CraftLensShowcase";
import { LiveLocalTime } from "@/components/site/LiveLocalTime";
import { homePortraits, siteProofCopy } from "@/content/craft";
import { openSiteProof } from "@/lib/site-proof";
import { BRAND_DESCRIPTION, buildPageMeta } from "@/lib/seo";

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [site, projects, experience, testimonials] = await Promise.all([
      getSite(),
      getProjects(),
      getExperience(),
      getTestimonials(),
    ]);
    return { site, projects, experience, testimonials };
  },
  head: () => {
    const seo = buildPageMeta({
      title: "Sule Malik | Product-minded Software Engineer",
      description: BRAND_DESCRIPTION,
      path: "/",
      type: "website",
      imageAlt: "Sule Malik, Product-minded Software Engineer",
    });

    return {
      meta: seo.meta,
      links: [
        seo.canonicalLink,
        {
          rel: "preload",
          as: "image",
          href: portraitMobile,
          type: "image/webp",
          fetchPriority: "high",
          media: "(max-width: 1023px)",
        },
        {
          rel: "preload",
          as: "image",
          href: portrait,
          type: "image/webp",
          fetchPriority: "high",
          media: "(min-width: 1024px)",
        },
      ],
    };
  },
  component: Home,
  pendingComponent: HomeSkeleton,
});

function Home() {
  const { site, projects, experience, testimonials } = Route.useLoaderData();
  const heroRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const portraitParallaxY = useTransform(heroScroll, [0, 1], ["0%", "6%"]);

  return (
    <Page>
      {/* ================= QUIET EDITORIAL HERO ================= */}
      <section
        ref={heroRef}
        className="relative overflow-hidden container-site pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24"
      >
        {/* Mobile Hero (< lg) */}
        <div className="block lg:hidden">
          <motion.figure
            style={shouldReduceMotion ? {} : { y: portraitParallaxY }}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: cinematicEase }}
            className="group relative flex min-h-[32rem] flex-col justify-end overflow-hidden rounded-3xl p-6 sm:min-h-[36rem] sm:p-9"
          >
            <picture>
              <source media="(min-width: 1024px)" srcSet={TRANSPARENT_PIXEL} />
              <motion.img
                src={portraitMobile}
                alt="Sule Malik"
                width={640}
                height={853}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                initial={shouldReduceMotion ? false : { scale: 1.04 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, delay: 0.08, ease: cinematicEase }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
              aria-hidden="true"
            />
            <figcaption className="relative z-10 text-white">
              <p className="text-xs font-medium text-white/80">{site.role}</p>
              <h1 className="mt-3 font-display text-3xl leading-[1.12] tracking-tight text-white sm:text-4xl">
                I build digital products with engineering precision and product{" "}
                <em className="italic">thinking.</em>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                I&apos;m Sule Malik, a product-minded software engineer working across frontend engineering, product analytics and growth. I build reliable digital products, understand how people use them, and improve the systems that help businesses grow.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/work"
                  className="btn-solid bg-white text-black hover:bg-white/90"
                >
                  View my work
                </Link>
                <Link
                  to="/contact"
                  className="rounded-full bg-black/40 px-4 py-2 text-xs font-medium text-white/95 backdrop-blur-sm transition-colors hover:bg-black/60"
                >
                  Open to opportunities
                </Link>
              </div>
              <button
                type="button"
                onClick={() => openSiteProof("mobile_hero")}
                className="mt-4 text-xs text-white/75 underline decoration-white/35 underline-offset-4 transition-colors hover:text-white cursor-pointer"
              >
                {siteProofCopy.triggerLabel}
              </button>
            </figcaption>
          </motion.figure>
        </div>

        {/* Desktop Hero (>= lg) */}
        <div className="hidden lg:grid lg:grid-cols-[1fr_1.12fr] lg:items-center lg:gap-14 xl:gap-20">
          <div>
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: cinematicEase }}
              className="text-sm font-medium text-primary"
            >
              {site.role}
            </motion.p>

            <h1 className="mt-5 font-display text-3xl leading-[1.12] tracking-tight text-foreground sm:text-4xl sm:leading-[1.08] md:text-5xl lg:text-[2.85rem] xl:text-[3.4rem]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={shouldReduceMotion ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.16, ease: cinematicEase }}
                >
                  I build digital products
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={shouldReduceMotion ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.26, ease: cinematicEase }}
                >
                  with engineering precision
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={shouldReduceMotion ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.36, ease: cinematicEase }}
                >
                  and product <em className="italic text-primary">thinking.</em>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.48, ease: cinematicEase }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground"
            >
              I&apos;m Sule Malik, a product-minded software engineer working across frontend engineering, product analytics and growth. I build reliable digital products, understand how people use them, and improve the systems that help businesses grow.
            </motion.p>

            <motion.ul
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.58, ease: cinematicEase }}
              className="mt-7 flex flex-wrap gap-2"
              aria-label="Core technologies"
            >
              {site.stack.map((t) => (
                <li
                  key={t}
                  className="inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-sm text-foreground/85 transition-colors duration-200 hover:text-primary"
                >
                  {getTechIcon(t, "size-4 shrink-0")}
                  <span>{t}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.68, ease: cinematicEase }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link to="/work" className="btn-solid">
                View my work
              </Link>
              <Link to="/contact" className="btn-outline">
                Let&apos;s work together
              </Link>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.78, ease: cinematicEase }}
              className="mt-6 flex flex-wrap items-center gap-5"
            >
              <LiveLocalTime variant="compact" />
              <button
                type="button"
                onClick={() => openSiteProof("desktop_hero")}
                className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary cursor-pointer"
              >
                {siteProofCopy.triggerLabel}
              </button>
            </motion.div>
          </div>

          <motion.figure
            style={shouldReduceMotion ? {} : { y: portraitParallaxY }}
            className="relative mx-auto w-full max-w-md will-change-transform sm:max-w-lg lg:mx-0 lg:max-w-[520px] lg:justify-self-end xl:max-w-[580px]"
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.6 }
              }
              animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              transition={{ duration: 1.15, delay: 0.35, ease: cinematicEase }}
              className="w-full"
            >
              <PortraitCarousel slides={homePortraits} variant="arch" priority desktopOnly />
            </motion.div>

            <motion.figcaption
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.95, ease: cinematicEase }}
              className="absolute bottom-5 right-5 rounded-full border border-border/70 bg-card/95 px-4 py-2 text-xs text-foreground backdrop-blur-sm"
            >
              Open to opportunities
            </motion.figcaption>
          </motion.figure>
        </div>
      </section>

      {/* ================= SELECTED WORK SHOWCASE ================= */}
      <HorizontalShowcase projects={projects} />

      {/* ================= PHILOSOPHY STATEMENT ================= */}
      <section className="container-site grid gap-10 border-t border-border/55 py-24 lg:grid-cols-[1fr_2.2fr]">
        <FadeUp>
          <p className="text-sm font-medium text-primary">Philosophy</p>
        </FadeUp>
        <FadeUp delay={0.1}>
          <p className="font-display text-3xl leading-snug text-foreground md:text-4xl">
            I care about turning complex ideas into simple, scalable products that people love,
            writing code with the user, the team, and the business in mind.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link to="/about" className="link-underline text-sm">
              Learn more about me
            </Link>
            <button
              type="button"
              onClick={() => openSiteProof("philosophy")}
              className="text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary cursor-pointer"
            >
              {siteProofCopy.triggerLabel}
            </button>
          </div>
        </FadeUp>
      </section>

      {/* ================= BUILD, MEASURE, GROW SHOWCASE ================= */}
      <CraftLensShowcase />

      {/* ================= EXPERIENCE ================= */}
      <section className="container-site grid gap-10 border-t border-border/55 py-24 lg:grid-cols-[1fr_2.2fr]">
        <FadeUp>
          <p className="text-sm font-medium text-primary">Experience</p>
        </FadeUp>
        <div>
          <ol className="divide-y divide-border/55 border-y border-border/55">
            {experience.map((e, idx) => (
              <motion.li
                key={e.role}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.06 * idx, ease: cinematicEase }}
                className="group -mx-3 grid gap-2 rounded-lg px-3 py-7 transition-colors duration-200 hover:bg-card/50 md:grid-cols-[8rem_1fr]"
              >
                <span className="font-mono text-xs text-muted-foreground transition-colors group-hover:text-foreground">
                  {e.period}
                </span>
                <div>
                  <p className="text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                    {e.role},{" "}
                    <span className="font-normal text-muted-foreground">{e.org}</span>
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{e.note}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <TestimonialsSection testimonials={testimonials} />

      {/* ================= BRIEF BUILDER CTA ================= */}
      <section className="relative overflow-hidden container-site py-24 text-center">
        <FadeUp>
          <h2 className="mx-auto max-w-3xl font-display text-4xl leading-tight sm:text-5xl md:text-6xl">
            Have a product in mind? <em className="italic text-primary">Let&apos;s build it.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
            Open to remote product engineering roles, contract engagements, product development consulting, and selective technical advisory.
          </p>
          <ProjectScopeWidget email={site.email} />
        </FadeUp>
      </section>
    </Page>
  );
}
