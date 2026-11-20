"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import TrisenoMark from "@/components/world/TrisenoMark";
import Countdown from "./Countdown";
import { DEPOSIT_LABEL } from "@/components/launch/schema";
import type { Spots } from "@/lib/launch";
import { word } from "@/lib/launchClock";

const pad = (n: number) => String(n).padStart(2, "0");
const STEP = 60; // six seats, sixty degrees apart
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Scroll to the form and put the cursor in it. */
export function goReserve() {
  const target = document.getElementById("reserve");
  if (!target) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  window.setTimeout(() => target.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), calm ? 0 : 900);
}

/** One armchair, drawn front-on. Colour and fill come from the seat's state in CSS. */
function Chair() {
  return (
    <svg className="lh-chair" viewBox="0 0 120 160" fill="none" aria-hidden="true">
      <path className="c-fill" d="M34 10 H86 L92 86 H28 Z" />
      <path className="c-hair" d="M50 20 L52 80 M70 20 L68 80" />
      <path className="c-fill" d="M12 74 Q12 64 22 64 H29 V110 H12 Z" />
      <path className="c-fill" d="M108 74 Q108 64 98 64 H91 V110 H108 Z" />
      <path className="c-fill" d="M24 86 H96 V110 H24 Z" />
      <path className="c-hair" d="M24 98 H96" />
      <path className="c-fill" d="M12 110 H108 V118 H12 Z" />
      <path className="c-fill" d="M20 118 L15 150 H24 L27 118 Z" />
      <path className="c-fill" d="M100 118 L105 150 H96 L93 118 Z" />
    </svg>
  );
}

/**
 * The first screen of /launch: a wheel of six chairs, one for each launch
 * seat this month. Reserved chairs are dark. The next open one is lit.
 * Drag the wheel (or use the arrows) and it turns; on load it spins once and
 * comes to rest on the seat that is yours. Every number is real.
 */
export default function Hall({ spots, closes }: { spots: Spots; closes: string }) {
  const full = Boolean(spots.fullMonth);
  const booked = spots.total - spots.left;
  const seat = pad(booked + 1);
  const home = -booked * STEP; // the angle that brings the next open seat to the front
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(booked);

  const a = useRef(home); // the wheel's current angle
  const goal = useRef<number | null>(null); // where it is heading, when it is settling
  const vel = useRef(0);
  const intro = useRef<{ t0: number; from: number } | null>(null);
  const raf = useRef(0);
  const dragging = useRef(false);
  const calm = useRef(false);
  const lastFront = useRef(booked);

  const paint = useCallback(() => {
    wheel.current?.style.setProperty("--a", a.current.toFixed(2));
    const f = mod(Math.round(-a.current / STEP), spots.total);
    if (f !== lastFront.current) {
      lastFront.current = f;
      setFront(f);
    }
  }, [spots.total]);

  const loop = useCallback(
    (now: number) => {
      raf.current = 0;
      if (intro.current) {
        const { t0, from } = intro.current;
        const p = Math.min(1, Math.max(0, (now - t0) / 3000));
        const e = 1 - Math.pow(1 - p, 4);
        a.current = from + (home - from) * e;
        if (p >= 1) intro.current = null;
      } else if (!dragging.current) {
        if (goal.current === null) {
          vel.current *= 0.94;
          a.current += vel.current;
          if (Math.abs(vel.current) < 0.15) goal.current = Math.round(a.current / STEP) * STEP;
        } else {
          a.current += (goal.current - a.current) * 0.11;
          if (Math.abs(goal.current - a.current) < 0.05) {
            a.current = goal.current;
            goal.current = null;
            vel.current = 0;
            paint();
            return;
          }
        }
      } else {
        paint();
        return;
      }
      paint();
      raf.current = requestAnimationFrame(loop);
    },
    [home, paint],
  );

  const kick = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [loop]);

  // first paint: the wheel spins once and lands on your seat
  useEffect(() => {
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm.current) {
      a.current = home;
      paint();
      return;
    }
    const from = home - 540;
    a.current = from;
    paint();
    const start = window.setTimeout(() => {
      intro.current = { t0: performance.now(), from };
      kick();
    }, 650);
    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [home, kick, paint]);

  // drag to turn
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let x0 = 0;
    let last = 0;
    let moved = 0;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      intro.current = null;
      goal.current = null;
      dragging.current = true;
      x0 = last = e.clientX;
      moved = 0;
      vel.current = 0;
      el.setPointerCapture(e.pointerId);
      el.setAttribute("data-drag", "");
    };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last;
      last = e.clientX;
      moved += Math.abs(dx);
      a.current += dx * 0.32;
      vel.current = dx * 0.32;
      paint();
    };
    const up = (e: PointerEvent) => {
      if (!dragging.current) return;
      dragging.current = false;
      el.removeAttribute("data-drag");
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (calm.current) {
        a.current = Math.round(a.current / STEP) * STEP;
        paint();
      } else {
        if (moved < 4) vel.current = 0;
        kick();
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [kick, paint]);

  const turn = (dir: 1 | -1) => {
    intro.current = null;
    const base = goal.current ?? Math.round(a.current / STEP) * STEP;
    goal.current = base + dir * STEP;
    if (calm.current) {
      a.current = goal.current;
      goal.current = null;
      paint();
    } else kick();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      turn(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      turn(-1);
    }
  };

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
    let f = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      f = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!f) f = requestAnimationFrame(step);
    };
    hero.addEventListener("pointermove", move);
    return () => {
      hero.removeEventListener("pointermove", move);
      cancelAnimationFrame(f);
    };
  }, []);

  const click = (e: React.MouseEvent) => {
    e.preventDefault();
    goReserve();
  };

  const stateOf = (i: number) => (i < booked ? "taken" : i === booked ? "next" : "open");
  const fs = stateOf(front);
  const seatWord = spots.left === 1 ? "seat" : "seats";

  return (
    <section ref={ref} className="lh-hero" aria-labelledby="lh-title">
      <span className="lh-torch" aria-hidden="true" />
      <div className="lh-hero__in">
        <p className="lh-eyebrow">
          <i className="dp-dot" aria-hidden="true" />
          <span>
            Launch seats · {spots.label} · {word(spots.total)} only
          </span>
        </p>
        <h1 id="lh-title" className="lh-title">
          {full ? (
            <>
              {spots.fullMonth} is full. <span>{word(spots.left)} {seatWord} left in {spots.label}.</span>
            </>
          ) : spots.left === spots.total ? (
            <>
              {word(spots.total)} seats. <span>{spots.label} is open.</span>
            </>
          ) : (
            <>
              {word(spots.left)} {seatWord} left <span>in {spots.label}.</span>
            </>
          )}
        </h1>
        <p className="lh-sub">
          We build {word(spots.total).toLowerCase()} websites a month and never more.{" "}
          {booked > 0 ? `${word(booked)} of ${spots.label}'s ${booked === 1 ? "seat is" : "seats are"} already taken. ` : ""}A{" "}
          {DEPOSIT_LABEL} deposit holds yours and goes toward your site. Refunded in full if you pass on the preview.
        </p>

        <div className="lh-wheelwrap" data-fs={fs}>
          <span className="lh-glow" aria-hidden="true" />
          <div
            ref={stage}
            className="lh-stage"
            role="group"
            tabIndex={0}
            onKeyDown={onKey}
            aria-label={`Six launch seats, ${booked} taken and ${spots.left} open. Use the arrow keys to turn the wheel.`}
          >
            <div ref={wheel} className="lh-wheel" style={{ ["--a" as string]: home }}>
              <span className="lh-disc" aria-hidden="true" />
              <ol className="lh-seats">
                {Array.from({ length: spots.total }, (_, i) => {
                  const state = stateOf(i);
                  return (
                    <li
                      key={i}
                      className="lh-seat"
                      data-state={state}
                      data-front={i === front ? "" : undefined}
                      style={{ ["--i" as string]: i }}
                    >
                      <div className="lh-seat__card">
                        <span className="lh-seat__no">No. {pad(i + 1)}</span>
                        <div className="lh-seat__art">
                          <span className="lh-seat__photo" aria-hidden="true" />
                          <Chair />
                          <TrisenoMark className="lh-seat__mark" variant={state === "taken" ? "solid" : "line"} />
                        </div>
                        <span className="lh-seat__state">{state === "taken" ? "Taken" : state === "next" ? "Yours" : "Open"}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div className="lh-wheel__ui">
            <button type="button" className="lh-turn" onClick={() => turn(1)} aria-label="Turn the wheel left">
              <CaretLeft size={18} weight="light" aria-hidden="true" />
            </button>
            <p className="lh-wheel__cap" aria-live="polite">
              <b>
                Seat {pad(front + 1)}
              </b>
              <span data-s={fs}>{fs === "taken" ? "Taken" : fs === "next" ? "Open, and next in line" : "Open"}</span>
            </p>
            <button type="button" className="lh-turn" onClick={() => turn(-1)} aria-label="Turn the wheel right">
              <CaretRight size={18} weight="light" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lh-act" id="dp-cta">
          <div className="lh-act__clock">
            <p className="lh-label">{full ? `${spots.label} opens in` : `${spots.label} closes in`}</p>
            <Countdown />
          </div>
          <a href="#reserve" onClick={click} className="lh-btn">
            <span>Take seat {seat}</span>
            <b>{DEPOSIT_LABEL}</b>
            <ArrowRight size={16} weight="light" aria-hidden="true" />
          </a>
          <p className="lh-act__note">
            {full ? `${spots.label} is being reserved now.` : `Closes ${closes}, 11:59 PM PT, or when the sixth is taken.`}
          </p>
        </div>
      </div>
    </section>
  );
}
