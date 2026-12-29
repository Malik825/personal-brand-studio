import { Link, useRouterState } from "@tanstack/react-router";
import { lazy, Suspense, type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Search } from "lucide-react";
import { site } from "@/content";
import { conversionCopy, directChannels } from "@/content/conversion";
import { footerCopy, siteProofCopy } from "@/content/craft";
import { featureUiCopy } from "@/content/resume-now";
import { openSiteProof, SITE_PROOF_EVENT } from "@/lib/site-proof";
import { trackEvent } from "@/lib/analytics/posthog";
import { cn } from "@/lib/utils";
import { EmailAction } from "./EmailAction";
import { LiveLocalTime } from "./LiveLocalTime";
import { ThemeToggle } from "./ThemeToggle";
import { GithubIcon, LinkedinIcon } from "@/components/icons/TechIcons";

const LazySiteProofModal = lazy(() =>
  import("./SiteProofModal").then((m) => ({ default: m.SiteProofModal })),
);

const nav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/work", label: "Work" },
  { to: "/writing", label: "Writing" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [isVisible, setIsVisible] = useState(true);
  const [isFixed, setIsFixed] = useState(false);
  const lastScrollY = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setIsVisible(true);
    const currentY = typeof window !== "undefined" ? window.scrollY : 0;
    setIsFixed(currentY > 40);
    lastScrollY.current = currentY;
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY.current;

      // At or near top of the page
      if (currentScrollY <= 40) {
        setIsVisible(true);
        setIsFixed(false);
      } else {
        setIsFixed(true);
        // Scrolling down -> hide navbar
        if (delta > 6) {
          setIsVisible(false);
        }
        // Scrolling up ("scroll top") -> reveal navbar
        else if (delta < -6) {
          setIsVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        isFixed
          ? isVisible
            ? "translate-y-0 border-b border-border/60 bg-background/85 backdrop-blur-md shadow-xs"
            : "-translate-y-full border-b border-transparent bg-background/85"
          : "translate-y-0 border-b-0 bg-transparent"
      )}
    >
      <div className="container-site">
        <div
          className={cn(
            "flex items-center justify-between gap-4 transition-all duration-300 ease-out",
            isFixed
              ? "py-2.5 sm:py-3"
              : "border-b border-foreground/20 py-5 sm:py-6"
          )}
        >
          <Link
            to="/"
            className="group font-display text-2xl tracking-tight transition-transform duration-200 hover:scale-[1.01]"
          >
            Sule Malik<span className="text-primary transition-colors group-hover:text-primary/80">.</span>
          </Link>
          <nav aria-label="Main" className="hidden gap-8 text-sm md:flex">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.to === "/" }}
                className="group relative py-1 outline-none focus-visible:text-primary"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={
                        isActive
                          ? "font-medium text-primary"
                          : "text-foreground/80 transition-colors duration-200 group-hover:text-primary"
                      }
                    >
                      {n.label}
                    </span>
                    {isActive ? (
                      shouldReduceMotion ? (
                        <span
                          aria-hidden
                          className="absolute inset-x-0 -bottom-0.5 h-px bg-primary"
                        />
                      ) : (
                        <motion.span
                          layoutId="header-active-nav"
                          aria-hidden
                          className="absolute inset-x-0 -bottom-0.5 h-px bg-primary"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )
                    ) : (
                      /* Hover underline: grows from the left, retracts to the right */
                      <span
                        aria-hidden
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-primary origin-right scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
                      />
                    )}
                  </>
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/search"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors duration-200 hover:border-foreground/30 hover:text-foreground"
              aria-label="Search site (⌘K)"
              title="Search (⌘K)"
            >
              <Search className="size-4" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <Link to="/contact" className="btn-solid group">
              <span>Let&apos;s talk</span>
            </Link>
          </div>
        </div>
        <nav
          aria-label="Mobile"
          className={cn(
            "flex gap-5 overflow-x-auto text-sm md:hidden scrollbar-none transition-all duration-300",
            isFixed ? "py-1.5" : "py-2.5"
          )}
        >
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              activeProps={{ className: "text-primary font-medium" }}
              className="shrink-0 transition-colors hover:text-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const [proofOpen, setProofOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setProofOpen(true);
    window.addEventListener(SITE_PROOF_EVENT, onOpen);
    return () => window.removeEventListener(SITE_PROOF_EVENT, onOpen);
  }, []);

  const handleOpenProof = () => {
    openSiteProof("footer");
  };

  return (
    <footer className="mt-24 border-t border-border/55 bg-card/55 text-sm text-muted-foreground">
      <div className="container-site pt-14 pb-28 sm:pt-16 sm:pb-14">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))] lg:gap-10">
          {/* Brand & Presence */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="font-display text-3xl tracking-tight text-foreground transition-colors hover:text-primary"
            >
              Sule Malik<span className="text-primary">.</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {footerCopy.tagline}
            </p>
            <LiveLocalTime variant="footer" className="mt-5" />
            <div className="mt-4">
              <EmailAction email={site.email} variant="inline" />
            </div>
          </div>

          {/* Navigate */}
          <div>
            <p className="text-xs font-medium text-foreground">
              {footerCopy.columns.navigate}
            </p>
            <ul className="mt-4 space-y-2.5">
              {nav.map((n) => (
                <li key={n.to}>
                  <Link
                    to={n.to}
                    className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/resume"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  {featureUiCopy.footerLinks.resume}
                </Link>
              </li>
              <li>
                <Link
                  to="/now"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  {featureUiCopy.footerLinks.now}
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  {footerCopy.searchLabel}
                </Link>
              </li>
            </ul>
          </div>

          {/* Elsewhere */}
          <div>
            <p className="text-xs font-medium text-foreground">
              {footerCopy.columns.elsewhere}
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={footerCopy.portfolioUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() =>
                    trackEvent("external_portfolio_clicked", { surface: "footer" })
                  }
                  className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors duration-200 hover:text-primary"
                  aria-label="Engineering portfolio on WebAddict (opens in a new tab)"
                >
                  <span>{footerCopy.portfolioLabel}</span>
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors duration-200 hover:text-primary"
                  aria-label="LinkedIn profile (opens in a new tab)"
                >
                  <LinkedinIcon className="size-4 shrink-0" />
                  <span>LinkedIn</span>
                </a>
              </li>
              {site.github && (
                <li>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors duration-200 hover:text-primary"
                    aria-label="GitHub profile (opens in a new tab)"
                  >
                    <GithubIcon className="size-4 shrink-0" />
                    <span>GitHub</span>
                  </a>
                </li>
              )}
              {directChannels.bookingUrl ? (
                <li>
                  <a
                    href={directChannels.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("booking_link_clicked", { surface: "footer" })
                    }
                    className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors duration-200 hover:text-primary"
                  >
                    <span>{conversionCopy.quickConnect.bookingCta}</span>
                    <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {/* Site / Colophon */}
          <div>
            <p className="text-xs font-medium text-foreground">
              {footerCopy.columns.colophon}
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={handleOpenProof}
                  className="text-foreground/90 underline decoration-border underline-offset-4 transition-colors duration-200 hover:text-primary hover:decoration-primary cursor-pointer"
                >
                  {siteProofCopy.triggerLabel}
                </button>
              </li>
              <li>
                <a
                  href="/rss.xml"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  {featureUiCopy.footerLinks.rss}
                </a>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-foreground/80 transition-colors duration-200 hover:text-primary"
                >
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="mt-12 flex flex-col gap-2 pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:pr-48 lg:pr-56">
          <p>© {new Date().getFullYear()} {site.name}. {site.role}.</p>
          <p className="font-mono text-[11px] text-muted-foreground/80">{site.location}</p>
        </div>
      </div>

      {proofOpen ? (
        <Suspense fallback={null}>
          <LazySiteProofModal open={proofOpen} onClose={() => setProofOpen(false)} />
        </Suspense>
      ) : null}
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.2em] text-foreground/80">
      <span className="h-px w-10 bg-foreground/60" />
      {children}
    </p>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="container-site pb-16 pt-16 md:pt-24">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-6 max-w-4xl font-display text-5xl leading-[1.02] tracking-tight md:text-7xl">
        {title}
      </h1>
      {children && (
        <div className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {children}
        </div>
      )}
    </section>
  );
}
