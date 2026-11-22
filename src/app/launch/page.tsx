import type { Metadata } from "next";
import TrisenoMark from "@/components/world/TrisenoMark";
import LaunchForm from "@/components/launch/LaunchForm";
import Hall from "@/components/launch/Hall";
import Plaque from "@/components/launch/Plaque";
import Countdown from "@/components/launch/Countdown";
import ClaimBar from "@/components/launch/ClaimBar";
import ToneBar from "@/components/launch/ToneBar";
import { DEPOSIT_LABEL } from "@/components/launch/schema";
import { launchSpots, stripeReady } from "@/lib/launch";
import { lastDayLabel } from "@/lib/launchClock";
import { SITE } from "@/lib/seo";
import "../contact.css";
import "../launch.css";

// the spot count is read from Stripe at most once a minute
export const revalidate = 60;

const TITLE = "Reserve Your Launch Spot | Triseno Systems";
const DESCRIPTION =
  "Reserve a launch spot with Triseno Systems. A deposit holds your spot, starts your custom website preview and goes toward your site. Refunded in full if you pass on the preview.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/launch" },
  // a page for leads Tristen sends here, not a search landing page
  robots: { index: false, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/launch`,
    siteName: SITE.name,
    type: "website",
    locale: "en_US",
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: "Reserve your launch spot — Triseno Systems" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og/default.png"] },
};

const STEPS = [
  {
    n: "01",
    title: "Reserve",
    body: `Answer three quick questions and place the ${DEPOSIT_LABEL} deposit. Your spot is held from that moment.`,
  },
  {
    n: "02",
    title: "Preview",
    body: "We design a custom preview of your site around your business, then walk you through it.",
  },
  {
    n: "03",
    title: "Launch",
    body: "Love it, and we finish it and take it live on your timeline with your deposit already applied. Pass on it, and the deposit comes back in full.",
  },
];

export default async function LaunchRoute() {
  const spots = await launchSpots();
  const booked = spots.total - spots.left;
  const seat = String(booked + 1).padStart(2, "0");
  const closes = lastDayLabel();

  return (
    <main className="lh" data-tone="silver" data-seat="obsidian">
      <div className="lh-plate" aria-hidden="true">
        <picture>
          <source media="(max-width: 767px)" srcSet="/worlds/portal-mobile.webp" />
          <img src="/worlds/portal-desktop.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
      </div>

      <header className="lh-bar">
        <a href="/" aria-label="Triseno Systems, back to the site">
          <TrisenoMark size={18} color="currentColor" />
          <span>
            Triseno <em>/</em> Launch
          </span>
        </a>
        <span className="lh-bar__live">
          <i className="dp-dot" aria-hidden="true" />
          {spots.left} of {spots.total} left
        </span>
      </header>

      <Hall spots={spots} closes={closes} />

      <section className="lh-steps" aria-labelledby="lh-steps-title">
        <h2 id="lh-steps-title" className="lh-h2">
          What your {DEPOSIT_LABEL} sets in motion
        </h2>
        <ol className="lh-steps__list">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="lh-steps__n" aria-hidden="true">
                {s.n}
              </span>
              <b>{s.title}</b>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="reserve" className="lh-reserve" aria-labelledby="reserve-title">
        <div className="lh-reserve__side">
          <p className="lh-eyebrow">
            <i className="dp-dot" aria-hidden="true" />
            <span>No. {seat} is open right now</span>
          </p>
          <h2 id="reserve-title" className="lh-h2">
            Put your name on it.
          </h2>
          <p className="lh-reserve__sub">
            Three quick questions and your details, then the {DEPOSIT_LABEL} deposit. Your spot is held the moment it goes through. It goes toward
            your site, and if the preview isn&apos;t right for you, it comes back in full.
          </p>
          <Plaque seat={seat} month={spots.label} />
          <div className="lh-reserve__clock">
            <p className="lh-label">
              {spots.left} of {spots.total} left · closes in
            </p>
            <Countdown compact />
          </div>
          <p className="lh-reserve__direct">
            Questions first? Call or text <a href={`tel:${SITE.phoneE164}`}>{SITE.phone}</a>
          </p>
        </div>

        <LaunchForm monthLabel={spots.label} ready={stripeReady()} nextMonth={Boolean(spots.fullMonth)} />
      </section>

      <footer className="lh-foot">
        <span>Triseno Systems</span>
        <a href="/">Back to the site</a>
      </footer>

      <ClaimBar left={spots.left} total={spots.total} month={spots.label} seat={seat} />
      <ToneBar />
    </main>
  );
}
