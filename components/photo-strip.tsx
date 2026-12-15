"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { GalleryPhoto } from "@/lib/content";

/** A row of photos that drifts sideways as you scroll past it. Links to the Photos page. */
export function PhotoStrip({ photos }: { photos: GalleryPhoto[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const listRef = useRef<HTMLUListElement>(null);
  const [overflow, setOverflow] = useState(0);

  // How far the row can travel: its width beyond the screen, plus the page margin.
  useEffect(() => {
    const measure = () => {
      const list = listRef.current;
      if (!list) return;
      setOverflow(Math.max(0, list.scrollWidth - window.innerWidth + 32));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [photos.length]);

  const x = useTransform(scrollYProgress, [0.15, 0.85], reduce ? [0, 0] : [0, -overflow]);

  return (
    <div ref={ref} className={reduce ? "no-scrollbar overflow-x-auto" : "overflow-hidden"}>
      <motion.ul ref={listRef} style={{ x }} className="flex w-max gap-3 pl-5 sm:gap-4 sm:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
        {photos.map((p, i) => (
          <li key={p.key} className="shrink-0">
            <Link
              href={`/photos#${encodeURIComponent(p.key)}`}
              className="group relative block h-56 overflow-hidden rounded-[12px] bg-raised sm:h-80"
              style={{ aspectRatio: `${Math.min(Math.max(p.width / p.height, 0.7), 1.6)}` }}
              aria-label={p.caption ?? p.alt ?? `Photo ${i + 1}`}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 480px, 360px"
                quality={70}
                placeholder="blur"
                blurDataURL={p.blurDataURL}
                className="zoom-img object-cover"
                style={{ objectPosition: p.focus ?? "50% 35%" }}
              />
            </Link>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
