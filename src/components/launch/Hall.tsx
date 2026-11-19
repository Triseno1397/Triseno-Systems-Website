"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import TrisenoMark from "@/components/world/TrisenoMark";
import Countdown from "./Countdown";
import { DEPOSIT_LABEL } from "@/components/launch/schema";
import type { Spots } from "@/lib/launch";
import { word } from "@/lib/launchClock";

const pad = (n: number) => String(n).padStart(2, "0");

/** Scroll to the form and put the cursor in it. */
export function goReserve() {
  const target = document.getElementById("reserve");
  if (!target) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  window.setTimeout(() => target.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), calm ? 0 : 900);
}

/**
 * The first screen of /launch: the hall, and the month's six monoliths
 * standing in it. A reserved one is dark. The next one is lit and waiting.
 * The room leans a little with the pointer and a light follows it across the
 * stone. Every number is real.
 */
export default function Hall({ spots, closes }: { spots: Spots; closes: string }) {
  const full = Boolean(spots.fullMonth);
  const booked = spots.total - spots.left;
  const seat = pad(booked + 1);
  const ref = useRef<HTMLElement>(null);

  // the room follows the pointer: two custom properties, written once a frame
  useEffect(() => {
    const hero = ref.current;
    // the whole page carries the lean, so the room behind moves with it
    const el = hero?.closest<HTMLElement>(".lh") ?? hero;
    if (!hero || !el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    };
    hero.addEventListener("pointermove", move);
    return () => {
      hero.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    goReserve();
  };

  return (
    <section ref={ref} className="lh-hero" aria-labelledby="lh-title">
      <span className="lh-torch" aria-hidden="true" />
      <div className="lh-hero__in">
        <p className="lh-eyebrow">
          <i className="dp-dot" aria-hidden="true" />
          <span>
            Launch spots · {spots.label} · {word(spots.total)} only
          </span>
        </p>
        <h1 id="lh-title" className="lh-title">
          {full ? (
            <>
              {spots.fullMonth} is full. <span>{word(spots.left)} left in {spots.label}.</span>
            </>
          ) : spots.left === spots.total ? (
            <>
              {word(spots.total)} websites. <span>{spots.label} is open.</span>
            </>
          ) : (
            <>
              {word(spots.left)} left <span>in {spots.label}.</span>
            </>
          )}
        </h1>
        <p className="lh-sub">
          We build {word(spots.total).toLowerCase()} websites a month and never more.{" "}
          {booked > 0 ? `${word(booked)} of ${spots.label}'s ${booked === 1 ? "is" : "are"} already reserved. ` : ""}A{" "}
          {DEPOSIT_LABEL} deposit puts your name on No. {seat} and goes toward your site. Refunded in full if you pass on the
          preview.
        </p>

        <ol className="lh-row" aria-label={`${booked} reserved, ${spots.left} open`}>
          {Array.from({ length: spots.total }, (_, i) => {
            const state = i < booked ? "taken" : i === booked ? "next" : "open";
            const body = (
              <>
                <span className="lh-slab__no">{pad(i + 1)}</span>
                <TrisenoMark className="lh-slab__mark" variant={state === "taken" ? "solid" : "line"} />
                <span className="lh-slab__state">{state === "taken" ? "Reserved" : state === "next" ? "Yours" : "Open"}</span>
              </>
            );
            return (
              <li key={i} className="lh-slab" data-state={state} style={{ ["--i" as string]: i }}>
                {state === "next" ? <span className="lh-slab__beam" aria-hidden="true" /> : null}
                {state === "taken" ? (
                  <span className="lh-slab__body">{body}</span>
                ) : (
                  <a href="#reserve" onClick={click} className="lh-slab__body" aria-label={`Reserve No. ${pad(i + 1)}`}>
                    {body}
                  </a>
                )}
                <span className="lh-slab__mirror" aria-hidden="true" />
              </li>
            );
          })}
        </ol>

        <div className="lh-act" id="dp-cta">
          <div className="lh-act__clock">
            <p className="lh-label">{full ? `${spots.label} opens in` : `${spots.label} closes in`}</p>
            <Countdown />
          </div>
          <a href="#reserve" onClick={click} className="lh-btn">
            <span>Reserve No. {seat}</span>
            <b>{DEPOSIT_LABEL}</b>
            <ArrowRight size={16} weight="light" aria-hidden="true" />
          </a>
          <p className="lh-act__note">
            {full ? `${spots.label} is being reserved now.` : `Closes ${closes}, 11:59 PM PT, or when the sixth is reserved.`}
          </p>
        </div>
      </div>
    </section>
  );
}
