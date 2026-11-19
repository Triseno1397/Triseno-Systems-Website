"use client";

import { useEffect, useState } from "react";
import { monthEndLA } from "./launchClock";

export interface Remaining {
  d: number;
  h: number;
  m: number;
  s: number;
}

/** Time left until the launch month closes. Null until mounted (no hydration mismatch). */
export function useCountdown(): Remaining | null {
  const [left, setLeft] = useState<Remaining | null>(null);
  useEffect(() => {
    let target = monthEndLA();
    const tick = () => {
      let ms = target - Date.now();
      if (ms <= 0) {
        target = monthEndLA();
        ms = Math.max(0, target - Date.now());
      }
      const sec = Math.floor(ms / 1000);
      setLeft({ d: Math.floor(sec / 86400), h: Math.floor((sec % 86400) / 3600), m: Math.floor((sec % 3600) / 60), s: sec % 60 });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return left;
}
