"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

const getSnapshot = () => formatter.format(new Date());
const getServerSnapshot = () => null; // time is client-only; avoids hydration mismatch

/** Live local time in Cyberjaya. */
export default function Clock({ className = "" }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <p className={`label ${className}`}>
      <span className="block text-muted">{site.location.label}</span>
      <span className="block tabular-nums text-text">
        {time ?? "--:--:--"}{" "}
        <span className="text-muted">{site.location.utcLabel}</span>
      </span>
    </p>
  );
}
