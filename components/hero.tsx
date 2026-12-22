"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Media } from "@/lib/content";

type Props = {
  name: string;
  oneLiner: string;
  photos: Media[];
  style: "crossfade" | "collage";
};

/**
 * The home page hero, in two styles. site.yml picks the default; adding ?hero=collage or
 * ?hero=crossfade to the URL previews the other one.
 */
export function Hero(props: Props) {
  const preview = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("hero"),
    () => null,
  );
  const style = preview === "collage" || preview === "crossfade" ? preview : props.style;

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("heromode", { detail: style }));
  }, [style]);

  return style === "collage" ? <Collage {...props} /> : <Crossfade {...props} />;
}

function Title({ name, oneLiner, light }: { name: string; oneLiner: string; light?: boolean }) {
  const reduce = useReducedMotion();
  const words = name.split(" ");
  return (
    <div>
      <h1
        className={`font-serif text-[clamp(3.6rem,13vw,10.5rem)] leading-[0.86] tracking-[-0.02em] ${
          light ? "text-white" : "text-fg"
        }`}
      >
        {words.map((w, i) => (
          <span key={w} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className={`block ${i === 1 ? "italic" : ""}`}
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={`mt-6 max-w-xl text-[0.94rem] leading-relaxed sm:text-lg ${light ? "text-white/80" : "text-muted"}`}
      >
        {/* Each sentence on its own line. */}
        {oneLiner.split(/(?<=\.)\s+(?=[A-Z])/).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </motion.p>
    </div>
  );
}

/* ---------------- Crossfade: full-bleed, slow fade between photos ---------------- */

const SLIDE_MS = 6500;

function Crossfade({ name, oneLiner, photos }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    if (photos.length < 2 || paused || reduce) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % photos.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [index, paused, photos.length, reduce]);

  return (
    <section
      ref={ref}
      aria-label="Introduction"
      className="grain relative isolate h-[100svh] min-h-[560px] overflow-hidden bg-[#0f1012]"
    >
      <motion.div style={{ y: imageY }} className="absolute inset-0 -z-10">
        <AnimatePresence initial={false}>
          {photos[index] && (
            <motion.div
              key={photos[index].key}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
            >
              <motion.div
                className="absolute inset-0"
                initial={reduce ? false : { scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: SLIDE_MS / 1000 + 2, ease: "linear" }}
              >
                <Image
                  src={photos[index].src}
                  alt={photos[index].alt}
                  fill
                  sizes="100vw"
                  quality={80}
                  preload={index === 0}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  placeholder="blur"
                  blurDataURL={photos[index].blurDataURL}
                  className="object-cover"
                  style={{ objectPosition: photos[index].focus ?? "50% 40%" }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Scrims keep the name legible over any photo. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-transparent to-transparent" />

      <motion.div
        style={{ y: textY, opacity: fade }}
        className="relative mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-16 sm:px-8 sm:pb-20"
      >
        <Title name={name} oneLiner={oneLiner} light />
      </motion.div>

      {photos.length > 1 && (
        <div
          className="absolute bottom-6 right-5 flex items-center gap-2 sm:bottom-8 sm:right-8"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {photos.map((p, i) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-current={i === index}
              className="group relative h-6 w-8 sm:w-10"
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/30" />
              {i === index && (
                <motion.span
                  key={`${index}-${paused}`}
                  className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-white"
                  initial={{ width: reduce || paused ? "100%" : "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: reduce || paused ? 0 : SLIDE_MS / 1000, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- Collage: loose, layered photos with depth on scroll ---------------- */

const layouts = [
  // desktop placement for up to five photos: left/top in %, width in %, rotation, depth
  { l: 47, t: 13, w: 34, r: -3, d: 0.25 },
  { l: 70, t: 33, w: 28, r: 4, d: 0.5 },
  { l: 52, t: 55, w: 30, r: -1.5, d: 0.8 },
  { l: 80, t: 6, w: 15, r: 6, d: 0.65 },
  { l: 44, t: 64, w: 16, r: 3, d: 1 },
];

const mobileLayouts = [
  { l: 4, t: 0, w: 60, r: -3 },
  { l: 44, t: 18, w: 52, r: 4 },
  { l: 14, t: 46, w: 54, r: -1 },
  { l: 62, t: 60, w: 34, r: 5 },
  { l: 0, t: 70, w: 30, r: 3 },
];

function Collage({ name, oneLiner, photos }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const [front, setFront] = useState<number | null>(null);
  const shown = photos.slice(0, 5);

  return (
    <section ref={ref} aria-label="Introduction" className="relative isolate overflow-hidden">
      <div className="mx-auto grid min-h-[100svh] max-w-6xl grid-cols-1 items-center gap-10 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-12 lg:pt-20">
        <div className="relative z-10 lg:col-span-6">
          <Title name={name} oneLiner={oneLiner} />
        </div>

        {/* Mobile and tablet: a compact overlapping cluster */}
        <div className="relative aspect-[4/4.4] w-full lg:hidden">
          {shown.map((p, i) => {
            const L = mobileLayouts[i];
            return (
              <CollagePhoto key={p.key} photo={p} i={i} style={{ left: `${L.l}%`, top: `${L.t}%`, width: `${L.w}%` }} rotate={L.r} front={front} setFront={setFront} />
            );
          })}
        </div>
      </div>

      {/* Desktop: photos drift at different speeds as you scroll */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="relative mx-auto h-full max-w-[1400px]">
          {shown.map((p, i) => {
            const L = layouts[i];
            return (
              <ParallaxLayer key={p.key} progress={scrollYProgress} depth={reduce ? 0 : L.d}>
                <CollagePhoto
                  photo={p}
                  i={i}
                  style={{ left: `${L.l}%`, top: `${L.t}%`, width: `${L.w}%` }}
                  rotate={L.r}
                  front={front}
                  setFront={setFront}
                  preload={i === 0}
                />
              </ParallaxLayer>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ParallaxLayer({
  progress,
  depth,
  children,
}: {
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  depth: number;
  children: React.ReactNode;
}) {
  const y = useTransform(progress, [0, 1], ["0vh", `${-depth * 28}vh`]);
  return (
    <motion.div style={{ y }} className="absolute inset-0">
      {children}
    </motion.div>
  );
}

function CollagePhoto({
  photo,
  i,
  style,
  rotate,
  front,
  setFront,
  preload,
}: {
  photo: Media;
  i: number;
  style: React.CSSProperties;
  rotate: number;
  front: number | null;
  setFront: (n: number | null) => void;
  preload?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.figure
      className="pointer-events-auto absolute overflow-hidden rounded-[10px] bg-raised shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] ring-1 ring-black/5"
      style={{ ...style, zIndex: front === i ? 20 : 10 - i }}
      initial={reduce ? false : { opacity: 0, y: 40, rotate: rotate * 2, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, rotate, scale: 1 }}
      whileHover={reduce ? undefined : { rotate: 0, scale: 1.03 }}
      transition={{ duration: 1.1, delay: 0.25 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setFront(i)}
      onHoverEnd={() => setFront(null)}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes="(min-width: 1024px) 30vw, 60vw"
        quality={80}
        preload={preload}
        placeholder="blur"
        blurDataURL={photo.blurDataURL}
        className="block h-auto w-full"
      />
    </motion.figure>
  );
}
