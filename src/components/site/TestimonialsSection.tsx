import { useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "@/components/site/Layout";
import { FadeUp } from "@/components/motion/FadeUp";
import { cinematicEase } from "@/components/motion/variants";
import { testimonialsCopy, type Testimonial } from "@/content";
import { getOptimizedImageUrl } from "@/lib/images";

function getCompanyMonogram(company: string): string {
  const words = company
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean);
  const first = words[0];
  const second = words[1];
  if (!first) return "";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

function cleanQuote(quote: string): string {
  return quote.trim().replace(/^["“”'‘’]+|["“”'‘’]+$/g, "").trim();
}

type TiltState = {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
};

const DEFAULT_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

function TestimonialCard({ item, idx }: { item: Testimonial; idx: number }) {
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 9;
    const rotateX = (0.5 - py) * 9;
    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt(DEFAULT_TILT);
  };

  return (
    <div className="[perspective:1000px]">
      <motion.figure
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, delay: 0.08 * idx, ease: cinematicEase }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...(!shouldReduceMotion
          ? {
              style: {
                transform: `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translateZ(${tilt.active ? "6px" : "0px"})`,
                transition: tilt.active
                  ? "transform 90ms ease-out, border-color 250ms ease, background-color 250ms ease, box-shadow 250ms ease"
                  : "transform 450ms cubic-bezier(0.16, 1, 0.3, 1), border-color 250ms ease, background-color 250ms ease, box-shadow 250ms ease",
                transformStyle: "preserve-3d" as const,
              },
            }
          : {})}
        className={
          "group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/55 p-7 backdrop-blur-sm hover:border-foreground/25 hover:bg-card/85 hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.18)] dark:border-[#383933] dark:bg-[#20211E]/90 dark:shadow-[inset_0_1px_0_0_rgba(241,239,233,0.06)] dark:hover:bg-[#292A26]/90 dark:hover:shadow-[0_24px_50px_-18px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(241,239,233,0.1)] " +
          (tilt.active ? "will-change-transform" : "")
        }
      >
        {/* Subtle cursor-following specular highlight */}
        {!shouldReduceMotion && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(216, 203, 177, 0.12), transparent 65%)`,
            }}
          />
        )}

        <div className="relative z-10">
          {/* Header row: company logo/monogram + case study link */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {item.companyLogo ? (
                <img
                  src={getOptimizedImageUrl(item.companyLogo, 240, 80)}
                  alt={item.companyLogoAlt || `${item.company} logo`}
                  loading="lazy"
                  decoding="async"
                  className="h-7 max-w-[110px] object-contain"
                />
              ) : (
                <span
                  aria-hidden
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background/80 font-mono text-[11px] font-medium tracking-wider text-foreground/85 dark:border-[#383933] dark:bg-[#171816]"
                >
                  {getCompanyMonogram(item.company)}
                </span>
              )}
              <span className="truncate font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {item.company}
              </span>
            </div>

            {item.projectSlug ? (
              <Link
                to="/work/$slug"
                params={{ slug: item.projectSlug }}
                className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-primary/90 transition-colors hover:text-primary"
              >
                <span>Case study</span>
                <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ) : null}
          </div>

          <blockquote className="mt-6 text-[0.95rem] leading-[1.7] text-foreground/90">
            <p>&ldquo;{cleanQuote(item.quote)}&rdquo;</p>
          </blockquote>
        </div>

        <figcaption className="relative z-10 mt-8 border-t border-border/60 pt-5 dark:border-[#383933]">
          <p className="font-medium text-foreground">{item.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {item.role} · {item.company}
          </p>
        </figcaption>
      </motion.figure>
    </div>
  );
}

type TestimonialsSectionProps = {
  testimonials: Testimonial[];
};

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="container-site border-b border-border py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_2.2fr] lg:items-end">
        <FadeUp>
          <Eyebrow>{testimonialsCopy.eyebrow}</Eyebrow>
        </FadeUp>
        <FadeUp delay={0.1}>
          <h2
            id="testimonials-heading"
            className="font-display text-3xl leading-snug text-foreground md:text-4xl"
          >
            {testimonialsCopy.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {testimonialsCopy.subheading}
          </p>
        </FadeUp>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((item, idx) => (
          <TestimonialCard key={item.id} item={item} idx={idx} />
        ))}
      </div>
    </section>
  );
}
