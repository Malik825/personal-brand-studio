import { useEffect, useState } from "react";
import { livingPresenceCopy } from "@/content/craft";
import { cn } from "@/lib/utils";

function formatLocalTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: livingPresenceCopy.timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

interface LiveLocalTimeProps {
  variant?: "compact" | "footer";
  className?: string;
}

export function LiveLocalTime({ variant = "compact", className }: LiveLocalTimeProps) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    setTime(formatLocalTime());
    const id = window.setInterval(() => {
      setTime(formatLocalTime());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const locationPart = time
    ? `${livingPresenceCopy.location}, ${time} ${livingPresenceCopy.timezoneLabel}`
    : `${livingPresenceCopy.location}, ${livingPresenceCopy.timezoneLabel}`;

  return (
    <p
      className={cn(
        "font-mono text-muted-foreground tabular-nums",
        variant === "compact" ? "text-[11px] tracking-[0.04em]" : "text-xs",
        className,
      )}
    >
      {locationPart}
    </p>
  );
}
