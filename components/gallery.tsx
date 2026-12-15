"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/content";

function formatDate(d?: string) {
  if (!d) return undefined;
  if (/^\d{4}$/.test(d)) return d;
  const date = new Date(d.length === 7 ? `${d}-01` : d);
  if (Number.isNaN(date.valueOf())) return d;
  return date.toLocaleDateString("en-US", {
    month: "long",
    ...(d.length > 7 ? { day: "numeric" } : {}),
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Justified photo grid: every row fills the width, each photo keeps its shape, so sizes vary
 * naturally. Clicking opens a lightbox with keyboard and swipe navigation.
 */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();

  // Opening /photos#<photo> (from the home page strip) jumps straight into that photo.
  useEffect(() => {
    const key = decodeURIComponent(window.location.hash.slice(1));
    if (!key) return;
    const i = photos.findIndex((p) => p.key === key);
    if (i < 0) return;
    const t = setTimeout(() => setOpen(i), 0);
    return () => clearTimeout(t);
  }, [photos]);

  const show = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
    lastFocus.current?.focus();
  }, []);

  return (
    <>
      <ul className="flex flex-wrap gap-2.5 [--rh:190px] sm:gap-3 sm:[--rh:250px] lg:[--rh:330px]">
        {photos.map((p, i) => {
          const ratio = p.width / p.height;
          return (
            <motion.li
              key={p.key}
              id={p.key}
              style={{ flexGrow: ratio * 100, flexBasis: `calc(var(--rh) * ${ratio})` }}
              className="relative"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.8, delay: (i % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => show(i)}
                className="group relative block w-full overflow-hidden rounded-[10px] bg-raised"
                style={{ paddingBottom: `${(1 / ratio) * 100}%` }}
                aria-label={`Open photo: ${p.caption ?? p.alt}`}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                  quality={80}
                  placeholder="blur"
                  blurDataURL={p.blurDataURL}
                  className="zoom-img object-cover"
                />
                {(p.caption || p.date) && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10 text-left text-[0.8rem] leading-snug text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    {p.caption}
                    {p.date && <span className="ml-2 text-white/60">{formatDate(p.date)}</span>}
                  </span>
                )}
              </button>
            </motion.li>
          );
        })}
        {/* Keeps the last row from stretching */}
        <li aria-hidden="true" style={{ flexGrow: 10000 }} />
      </ul>

      <Lightbox photos={photos} index={open} onClose={close} onIndex={setOpen} />
    </>
  );
}

function Lightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: GalleryPhoto[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [dir, setDir] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const go = useCallback(
    (step: number) => {
      if (index == null) return;
      setDir(step);
      onIndex((index + step + photos.length) % photos.length);
    },
    [index, onIndex, photos.length],
  );

  useEffect(() => {
    if (index == null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, go, onClose]);

  if (!mounted) return null;
  const p = index != null ? photos[index] : null;

  return createPortal(
    <AnimatePresence>
      {p && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={p.caption ?? p.alt}
          data-lenis-prevent
          className="fixed inset-0 z-[90] flex flex-col bg-[#0d0e10]/95 text-white backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <span className="text-sm tabular-nums text-white/60">
              {index! + 1} / {photos.length}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="grid size-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={p.key}
                custom={dir}
                className="absolute inset-4 sm:inset-x-20 sm:inset-y-4"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60 || info.velocity.x < -400) go(1);
                  else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
                }}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="100vw"
                  quality={90}
                  placeholder="blur"
                  blurDataURL={p.blurDataURL}
                  className="pointer-events-none select-none object-contain"
                  draggable={false}
                />
              </motion.div>
            </AnimatePresence>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white sm:grid"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white sm:grid"
                >
                  →
                </button>
              </>
            )}
          </div>

          <div className="min-h-16 px-4 pb-6 pt-3 text-center sm:px-6">
            {p.caption && <p className="font-serif text-xl leading-snug">{p.caption}</p>}
            <p className="mt-1 text-sm text-white/55">
              {[formatDate(p.date), p.credit].filter(Boolean).join(" · ")}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
