"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () =>
  import("framer-motion").then((mod) => mod.domMax);

/** Bọc LazyMotion (nạp lười domMax cho layoutId) và MotionConfig tôn trọng prefers-reduced-motion. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        <div className="MotionProvider contents">{children}</div>
      </LazyMotion>
    </MotionConfig>
  );
}
