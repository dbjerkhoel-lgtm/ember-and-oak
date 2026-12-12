"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import "./lighting-intro.css";

const seenKey = "ember-oak-lighting-seen";
const guidedKey = "ember-oak-guided-v2";
const fullDuration = 2700;
const returnDuration = 300;
let seenInDocument = false;
const guidedEntries = [
  "food",
  "food-order",
  "order",
  "catering",
  "catering-events",
  "events",
];

// Positions follow the bulbs in the original truck photograph.
const bulbs = [
  [2.1, 26.1],
  [6.7, 27.2],
  [11.4, 27.8],
  [16.4, 27.8],
  [21.5, 27.0],
  [26.8, 25.5],
  [32.7, 23.3],
  [39.2, 18.4],
  [45.9, 15.2],
  [52.9, 11.5],
  [59.2, 8.2],
  [61.4, 4.1],
];

function shouldSkipForGuide() {
  const params = new URLSearchParams(window.location.search);
  const entry =
    params.get("guided") || params.get("guide") || params.get("tour");
  if (entry && guidedEntries.includes(entry)) return true;

  try {
    const saved = sessionStorage.getItem(guidedKey);
    const tour = saved ? JSON.parse(saved) : null;
    return tour?.active === true || tour?.complete === true;
  } catch {
    return false;
  }
}

function claimFirstVisit() {
  if (seenInDocument) return false;
  seenInDocument = true;

  try {
    if (sessionStorage.getItem(seenKey) === "1") return false;
    sessionStorage.setItem(seenKey, "1");
    return true;
  } catch {
    // Private embeds can block storage. Prefer the brief reveal on a reload
    // or a same-site return instead of replaying the full sequence.
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navigation && navigation.type !== "navigate") return false;
    return !document.referrer.startsWith(`${window.location.origin}/`);
  }
}

export function markLightingSessionVisited() {
  seenInDocument = true;
  try {
    sessionStorage.setItem(seenKey, "1");
  } catch {}
}

type LightingIntroProps = {
  image: string;
  announcement: string;
  grate?: string;
};

export function LightingIntro({
  image,
  announcement,
  grate,
}: LightingIntroProps) {
  const introRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<(() => void) | null>(null);
  const repeatRef = useRef<boolean | null>(null);

  useLayoutEffect(() => {
    const intro = introRef.current;
    if (!intro || window.location.pathname !== "/") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || shouldSkipForGuide()) return;

    if (repeatRef.current === null) {
      repeatRef.current = !claimFirstVisit();
    }
    const repeat = repeatRef.current;

    const dismiss = () => {
      intro.hidden = true;
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", pointerDown, true);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("focusin", focusIn);
      window.removeEventListener("ember-tour", dismiss);
      window.removeEventListener("pagehide", dismiss);
      motion.removeEventListener("change", preferenceChanged);
      dismissRef.current = null;
    };
    const pointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        skipRef.current?.contains(event.target)
      )
        return;
      dismiss();
    };
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const focusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !intro.contains(event.target))
        dismiss();
    };
    const preferenceChanged = (event: MediaQueryListEvent) => {
      if (event.matches) dismiss();
    };

    intro.dataset.lightingMode = repeat ? "short" : "full";
    intro.hidden = false;
    const timer = window.setTimeout(
      dismiss,
      repeat ? returnDuration : fullDuration,
    );
    dismissRef.current = dismiss;
    window.addEventListener("pointerdown", pointerDown, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", keyDown);
    window.addEventListener("focusin", focusIn);
    window.addEventListener("ember-tour", dismiss);
    window.addEventListener("pagehide", dismiss);
    motion.addEventListener("change", preferenceChanged);

    return dismiss;
  }, []);

  const artwork = {
    "--lighting-truck": `url(${JSON.stringify(image)})`,
    "--lighting-grate": `url(${JSON.stringify(grate || image)})`,
  } as CSSProperties;

  return (
    <div className="lighting-intro" ref={introRef} style={artwork} hidden>
      <div className="lighting-intro__film" aria-hidden="true">
        <div className="lighting-intro__grate">
          <div className="lighting-intro__grate-photo" />
          <i className="lighting-intro__ember" />
          <i className="lighting-intro__catch" />
        </div>
        <div className="lighting-intro__truck">
          <div className="lighting-intro__scene">
            <div className="lighting-intro__truck-photo" />
            <div className="lighting-intro__window">
              <div className="lighting-intro__shutter" />
            </div>
            <i className="lighting-intro__service-glow" />
            {bulbs.map(([x, y], index) => (
              <i
                className="lighting-intro__bulb"
                key={x}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  animationDelay: `${990 + index * 47}ms`,
                }}
              />
            ))}
          </div>
        </div>
        {announcement && (
          <div className="lighting-intro__board">{announcement}</div>
        )}
      </div>
      <button
        type="button"
        className="lighting-intro__skip"
        ref={skipRef}
        onClick={() => dismissRef.current?.()}
      >
        Skip intro
      </button>
    </div>
  );
}

export default LightingIntro;
