import { useEffect, useState } from "react";
import { aboutUiCopy } from "@/content/about-ui";
import { LiveLocalTime } from "./LiveLocalTime";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const GHANA_START = 8;
const GHANA_END = 18;
const LOCAL_START = 9;
const LOCAL_END = 18;

interface VisitorTimeInfo {
  city: string;
  offsetHours: number;
  localTime: string;
  overlapHours: number;
  utcHour: number;
}

function isLocalWorkHour(utcHour: number, offsetHours: number): boolean {
  const local = (((utcHour + offsetHours) % 24) + 24) % 24;
  return local >= LOCAL_START && local < LOCAL_END;
}

function countOverlapHours(offsetHours: number): number {
  let count = 0;
  for (let h = GHANA_START; h < GHANA_END; h += 1) {
    if (isLocalWorkHour(h, offsetHours)) count += 1;
  }
  return count;
}

function formatCityFromZone(timeZone: string): string {
  const segment = timeZone.split("/").pop() ?? timeZone;
  return segment.replace(/_/g, " ");
}

function readVisitorTime(): VisitorTimeInfo | null {
  try {
    const now = new Date();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const offsetHours = Math.round(-now.getTimezoneOffset() / 60);
    const localTime = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);

    return {
      city: formatCityFromZone(tz),
      offsetHours,
      localTime,
      overlapHours: countOverlapHours(offsetHours),
      utcHour: now.getUTCHours(),
    };
  } catch {
    return null;
  }
}

export function TimezoneOverlap() {
  const [visitor, setVisitor] = useState<VisitorTimeInfo | null>(null);

  useEffect(() => {
    setVisitor(readVisitorTime());
    const id = window.setInterval(() => {
      setVisitor(readVisitorTime());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const showVisitorRow = visitor !== null && visitor.offsetHours !== 0;

  const summaryText = visitor
    ? visitor.overlapHours > 0
      ? `Your local time (${visitor.city}, ${visitor.localTime}): ${visitor.overlapHours} hours of daily overlap with Ghana.`
      : `Your local time (${visitor.city}, ${visitor.localTime}): async-first collaboration with flexible sync windows.`
    : aboutUiCopy.timezone.ssrSummary;

  const rows: Array<{
    id: string;
    label: string;
    offsetHours: number;
    note: string;
    isGhana?: boolean;
  }> = [
    {
      id: "ghana",
      label: aboutUiCopy.timezone.ghanaLabel,
      offsetHours: 0,
      note: aboutUiCopy.timezone.ghanaHoursLabel,
      isGhana: true,
    },
    ...(showVisitorRow
      ? [
          {
            id: "visitor",
            label: `Your time (${visitor.city})`,
            offsetHours: visitor.offsetHours,
            note:
              visitor.overlapHours > 0
                ? `${visitor.overlapHours}h daily overlap`
                : "Async-first",
          },
        ]
      : []),
    ...aboutUiCopy.timezone.referenceZones
      .filter((z) => !showVisitorRow || z.offsetHours !== visitor.offsetHours)
      .map((z) => {
        const hrs = countOverlapHours(z.offsetHours);
        return {
          id: z.id,
          label: z.label,
          offsetHours: z.offsetHours,
          note: hrs === GHANA_END - GHANA_START ? "Full day overlap" : `${hrs}h daily overlap`,
        };
      }),
  ];

  return (
    <div className="rounded-3xl border border-border/55 bg-card p-7 sm:p-9">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl tracking-tight text-foreground sm:text-3xl">
          {aboutUiCopy.timezone.heading}
        </h2>
        <LiveLocalTime variant="footer" />
      </div>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {summaryText}
      </p>

      <div className="mt-7 space-y-4">
        {rows.map((row) => (
          <div key={row.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4 text-xs">
              <span className="font-medium text-foreground">{row.label}</span>
              <span className="font-mono text-muted-foreground">{row.note}</span>
            </div>
            <div
              className="grid grid-cols-24 gap-0.5 overflow-hidden rounded-full"
              aria-hidden="true"
            >
              {HOURS.map((h) => {
                const isGhanaWork = h >= GHANA_START && h < GHANA_END;
                const isRowWork = row.isGhana ? isGhanaWork : isLocalWorkHour(h, row.offsetHours);
                const isOverlap = !row.isGhana && isRowWork && isGhanaWork;
                const isNow = visitor !== null && visitor.utcHour === h;

                return (
                  <span
                    key={h}
                    className={cn(
                      "h-2 transition-colors",
                      row.isGhana
                        ? isGhanaWork
                          ? "bg-foreground/75"
                          : "bg-background/80"
                        : isOverlap
                          ? "bg-primary"
                          : isRowWork
                            ? "bg-foreground/20"
                            : "bg-background/80",
                      isNow && "ring-1 ring-inset ring-foreground",
                    )}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
