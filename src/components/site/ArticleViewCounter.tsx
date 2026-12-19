import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { isOwnerOptedOut } from "@/lib/analytics/guard";

interface ArticleViewCounterProps {
  slug: string;
  initialViews?: number | undefined;
}

interface ArticleViewsResponse {
  ok?: boolean;
  configured?: boolean;
  views?: number;
}

export function ArticleViewCounter({ slug, initialViews }: ArticleViewCounterProps) {
  const [views, setViews] = useState<number | null>(
    typeof initialViews === "number" && Number.isFinite(initialViews) && initialViews >= 0
      ? initialViews
      : null,
  );

  useEffect(() => {
    setViews(
      typeof initialViews === "number" && Number.isFinite(initialViews) && initialViews >= 0
        ? initialViews
        : null,
    );
  }, [slug, initialViews]);

  useEffect(() => {
    let cancelled = false;
    const storageKey = `viewed:article:${slug}`;

    let alreadyViewed = false;
    try {
      alreadyViewed = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      // sessionStorage may be unavailable in restricted contexts
    }

    const skipIncrement = alreadyViewed || isOwnerOptedOut();

    const request = skipIncrement
      ? fetch(`/api/public/article-views?slug=${encodeURIComponent(slug)}`, {
          method: "GET",
          headers: { Accept: "application/json" },
        })
      : fetch("/api/public/article-views", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ slug }),
        });

    request
      .then((res) => (res.ok ? (res.json() as Promise<ArticleViewsResponse>) : null))
      .then((data) => {
        if (cancelled || !data || data.ok === false) return;
        if (typeof data.views === "number" && Number.isFinite(data.views)) {
          if (data.configured !== false || data.views > 0) {
            setViews(data.views);
          }
          if (!skipIncrement && data.configured !== false) {
            try {
              window.sessionStorage.setItem(storageKey, "1");
            } catch {
              // ignore storage quota / privacy mode errors
            }
          }
        }
      })
      .catch(() => {
        // Non-critical telemetry UI; fail silently
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (views === null) return null;

  return (
    <>
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1 tabular-nums">
        <Eye className="size-3 shrink-0" aria-hidden />
        <span>
          {views.toLocaleString()} {views === 1 ? "view" : "views"}
        </span>
      </span>
    </>
  );
}
