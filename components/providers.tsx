"use client";

import { MotionConfig } from "framer-motion";

/** Every animation on the site honours the visitor's prefers-reduced-motion setting. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
