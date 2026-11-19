"use client";

import { useEffect, useState } from "react";
import TrisenoMark from "@/components/world/TrisenoMark";

export const ANSWERS_EVENT = "launch:answers";

export interface PlaqueAnswers {
  businessName: string;
  business: string;
  timing: string;
}

/**
 * The visitor's own monolith, beside the form. It starts blank and is
 * engraved as they answer: their business name, what they do, when it goes
 * live. LaunchForm announces its answers on the window; nothing here is sent
 * anywhere.
 */
export default function Plaque({ seat, month, fixedName }: { seat?: string; month: string; fixedName?: string }) {
  const [a, setA] = useState<PlaqueAnswers>({ businessName: fixedName ?? "", business: "", timing: "" });

  useEffect(() => {
    if (fixedName !== undefined) return;
    const on = (e: Event) => setA((e as CustomEvent<PlaqueAnswers>).detail);
    window.addEventListener(ANSWERS_EVENT, on);
    return () => window.removeEventListener(ANSWERS_EVENT, on);
  }, [fixedName]);

  const name = a.businessName.trim();
  // long names step down in size so they always fit the stone
  const size = name.length > 28 ? "s" : name.length > 16 ? "m" : "l";

  return (
    <div className="lh-plaque" data-named={name ? "" : undefined} aria-hidden="true">
      <span className="lh-plaque__beam" />
      <div className="lh-plaque__stone">
        <span className="lh-plaque__no">{seat ? `No. ${seat}` : "Reserved"}</span>
        <TrisenoMark className="lh-plaque__mark" variant="line" />
        <span className="lh-plaque__for">{name ? "Reserved for" : "Reserved for you"}</span>
        <span className="lh-plaque__name" data-size={size} key={name ? "n" : "e"}>
          {name || "Your business"}
        </span>
        <span className="lh-plaque__lines">
          <span data-on={a.business ? "" : undefined}>{a.business || "What you do"}</span>
          <span data-on={a.timing ? "" : undefined}>{a.timing || "When it goes live"}</span>
        </span>
        <span className="lh-plaque__month">{month}</span>
      </div>
      <span className="lh-plaque__mirror" />
    </div>
  );
}
