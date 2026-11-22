"use client";

import { useEffect, useState } from "react";

/**
 * Preview-only switcher for /launch: colour palette (data-tone) and seat art
 * (data-seat) on the page root. Remembers the choice and reads ?tone= and
 * ?seat= so a link opens a given combination. Remove once both are chosen.
 */
const TONES = [
  { key: "violet", label: "Violet", sw: "#9d5cff" },
  { key: "silver", label: "Silver", sw: "#d9dee6" },
  { key: "champagne", label: "Champagne", sw: "#d6b070" },
  { key: "rose", label: "Rose", sw: "#e88ca6" },
  { key: "ocean", label: "Ocean", sw: "#50a8de" },
  { key: "emerald", label: "Emerald", sw: "#3fbf8f" },
] as const;
const SEATS = [
  { key: "orbit", label: "Orbit thrones, six versions" },
  { key: "obsidian", label: "Obsidian throne" },
  { key: "aero", label: "Aero throne" },
  { key: "crystal", label: "Crystal throne" },
  { key: "petal", label: "Petal throne" },
  { key: "ring", label: "Halo ring throne" },
  { key: "line", label: "Line drawing" },
] as const;
const KEY = "triseno-launch-look-2";

export default function ToneBar() {
  const [tone, setTone] = useState<string>("silver");
  const [seat, setSeat] = useState<string>("orbit");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let saved: { tone?: string; seat?: string } = {};
    try {
      saved = JSON.parse(window.localStorage.getItem(KEY) || "{}");
    } catch {}
    const t = q.get("tone") ?? saved.tone;
    const s = q.get("seat") ?? saved.seat;
    if (t && TONES.some((x) => x.key === t)) setTone(t);
    if (s && SEATS.some((x) => x.key === s)) setSeat(s);
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lh");
    root?.setAttribute("data-tone", tone);
    root?.setAttribute("data-seat", seat);
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ tone, seat }));
    } catch {}
  }, [tone, seat]);

  return (
    <div className="lh-tones" role="group" aria-label="Look preview">
      <div className="lh-tones__row">
        {TONES.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-label={t.label}
            title={t.label}
            aria-pressed={tone === t.key}
            style={{ ["--sw" as string]: t.sw }}
            onClick={() => setTone(t.key)}
          />
        ))}
      </div>
      <div className="lh-tones__row">
        {SEATS.map((s) => (
          <button
            key={s.key}
            type="button"
            className="lh-tones__seat"
            aria-label={s.label}
            title={s.label}
            aria-pressed={seat === s.key}
            data-line={s.key === "line" ? "" : undefined}
            style={s.key === "line" ? undefined : { ["--seat" as string]: `url(/launch/seat-${s.key}.webp)` }}
            onClick={() => setSeat(s.key)}
          >
            {s.key === "line" ? "/" : null}
          </button>
        ))}
      </div>
    </div>
  );
}
