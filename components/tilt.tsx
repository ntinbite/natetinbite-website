"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * Tilts its child a few degrees toward the pointer, with a faint light sheen.
 * Mouse and trackpad only; touch devices and reduced motion get a still card.
 */
export function Tilt({ children, className, max = 3.5 }: { children: React.ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18, mass: 0.4 };
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const sx = useTransform(px, (v) => `${v * 100}%`);
  const sy = useTransform(py, (v) => `${v * 100}%`);
  const sheen = useMotionTemplate`radial-gradient(60% 60% at ${sx} ${sy}, rgb(255 255 255 / 0.16), transparent 70%)`;

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={`group/tilt relative [perspective:1200px] ${className ?? ""}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative h-full">
        {children}
        <motion.div
          aria-hidden
          style={{ backgroundImage: sheen }}
          className="pointer-events-none absolute inset-0 rounded-[18px] opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/tilt:opacity-100"
        />
      </motion.div>
    </motion.div>
  );
}
