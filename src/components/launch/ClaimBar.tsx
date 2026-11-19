"use client";

import { useEffect, useState } from "react";
import { goReserve } from "./Hall";
import { useCountdown } from "@/lib/useCountdown";
import { DEPOSIT_LABEL } from "@/components/launch/schema";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A bar that rides the bottom of the screen once the first button has scrolled
 * away, and steps aside when the form itself is on screen.
 */
export default function ClaimBar({ left, total, month, seat }: { left: number; total: number; month: string; seat: string }) {
  const t = useCountdown();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const cta = document.getElementById("dp-cta");
    const form = document.getElementById("reserve");
    if (!cta || !form) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      const pastCta = !seen.get(cta) && cta.getBoundingClientRect().top < 0;
      setShow(pastCta && !seen.get(form));
    });
    io.observe(cta);
    io.observe(form);
    return () => io.disconnect();
  }, []);

  return (
    <div className="dp-claim" data-show={show ? "" : undefined} aria-hidden={show ? undefined : true}>
      <p className="dp-claim__count">
        <i className="dp-dot" aria-hidden="true" />
        <b>
          {left} of {total}
        </b>
        <span>{month} spots left</span>
      </p>
      <p className="dp-claim__time" aria-hidden="true">
        {t ? `Closes in ${t.d}d ${pad(t.h)}h ${pad(t.m)}m ${pad(t.s)}s` : ""}
      </p>
      <button type="button" className="dp-claim__go" tabIndex={show ? 0 : -1} onClick={goReserve}>
        Reserve No. {seat} · {DEPOSIT_LABEL}
      </button>
    </div>
  );
}
