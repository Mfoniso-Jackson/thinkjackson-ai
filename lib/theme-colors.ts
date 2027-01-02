"use client";

import { useEffect, useState } from "react";

export type ThemeColors = { fg: string; signal: string; volt: string; steel: string; line: string };

const darkFallback: ThemeColors = {
  fg: "rgb(255 255 255)",
  signal: "rgb(139 233 215)",
  volt: "rgb(215 241 113)",
  steel: "rgb(159 179 200)",
  line: "rgba(191, 219, 254, 0.18)"
};

function readThemeColors(): ThemeColors {
  if (typeof document === "undefined") return darkFallback;
  const style = getComputedStyle(document.documentElement);
  const channel = (name: string) => style.getPropertyValue(`--${name}`).trim();
  if (!channel("fg")) return darkFallback;
  return {
    fg: `rgb(${channel("fg")})`,
    signal: `rgb(${channel("signal")})`,
    volt: `rgb(${channel("volt")})`,
    steel: `rgb(${channel("steel")})`,
    line: `rgb(${channel("steel")} / 0.35)`
  };
}

/**
 * Canvas drawing cannot use CSS classes, so components that paint with
 * colours (the knowledge-graph map) read the theme's CSS variables here and
 * repaint when the theme changes, whether by the toggle or the system.
 */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(darkFallback);
  useEffect(() => {
    const update = () => setColors(readThemeColors());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = window.matchMedia("(prefers-color-scheme: light)");
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);
  return colors;
}
