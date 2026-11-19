"use client";

import { useCountdown } from "@/lib/useCountdown";

const pad = (n: number) => String(n).padStart(2, "0");

/** The board: days, hours, minutes, seconds until the month closes. Real time, ticking. */
export default function Countdown({ compact = false }: { compact?: boolean }) {
  const t = useCountdown();
  const units: [string, number | null][] = [
    ["Days", t?.d ?? null],
    ["Hrs", t?.h ?? null],
    ["Min", t?.m ?? null],
    ["Sec", t?.s ?? null],
  ];
  return (
    <div className="dp-cd" data-compact={compact ? "" : undefined}>
      <span className="sr-only">{t ? `${t.d} days and ${t.h} hours left` : ""}</span>
      {units.map(([label, v]) => (
        <span key={label} className="dp-cd__u" aria-hidden="true">
          <span className="dp-cd__n">
            <b key={v ?? "x"}>{v === null ? "--" : pad(v)}</b>
          </span>
          <small>{label}</small>
        </span>
      ))}
    </div>
  );
}
