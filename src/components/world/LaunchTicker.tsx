"use client";

import { WarpLink } from "./WarpProvider";
import { useLaunchSpots } from "@/lib/useLaunchSpots";
import { useCountdown } from "@/lib/useCountdown";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The launch ticker: a strip of black glass at the top of every page with the
 * live count of open launch spots, six small monoliths (dark = reserved, lit = open), a
 * clock running down to the real end of the month, and a way in to
 * /launch. The count is real (lib/launch.ts). Transform and opacity only.
 */
export default function LaunchTicker() {
  const s = useLaunchSpots();
  const t = useCountdown();
  if (!s) return null;

  const booked = s.total - s.left;
  const label = s.full
    ? `${s.month} launch spots are fully reserved. Reserve a ${s.next} spot with a $100 deposit.`
    : `${s.left} of ${s.total} ${s.month} launch spots are left. Reserve one with a $100 deposit.`;

  return (
    <div className="lt-wrap">
      <WarpLink href="/launch" aria-label={label} className="lt">
        <span className="lt__count" aria-hidden="true">
          <i className="lt__dot" />
          <b>{s.full ? "Fully reserved" : `${s.left} of ${s.total}`}</b>
          <small>
            <span className="lt__mo-full">{s.full ? `${s.month} launch spots` : `${s.month} spots left`}</span>
            <span className="lt__mo-short">{s.full ? s.month.slice(0, 3) : "left"}</span>
          </small>
        </span>
        <span className="lt__marks" aria-hidden="true">
          {Array.from({ length: s.total }, (_, i) => (
            <i key={i} data-taken={i < booked ? "" : undefined} data-next={i === booked ? "" : undefined} style={{ ["--i" as string]: i }} />
          ))}
        </span>
        <span className="lt__clock" aria-hidden="true">
          <small>{s.full ? `${s.next} opens in` : "Closes in"}</small>
          <b>{t ? `${t.d}d ${pad(t.h)}:${pad(t.m)}:${pad(t.s)}` : "--d --:--:--"}</b>
        </span>
        <span className="lt__go" aria-hidden="true">
          {s.full ? `Reserve ${s.next.slice(0, 3)}` : "Reserve yours"}
        </span>
      </WarpLink>
    </div>
  );
}
