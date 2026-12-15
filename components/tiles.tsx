import Image from "next/image";
import Link from "next/link";
import type { Highlight, Media } from "@/lib/content";
import { ArrowUpRight } from "./icons";
import { Tilt } from "./tilt";

/** A large highlight tile: full image, title, years and at most one line. */
export function HighlightTile({ h, priority }: { h: Highlight; priority?: boolean }) {
  return (
    <Tilt>
      <Link
        href={h.href}
        className="lift group relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-raised"
        aria-label={`${h.title}${h.years ? `, ${h.years}` : ""}`}
      >
        {h.documents.length > 0 ? (
          <DocumentArt docs={h.documents} />
        ) : h.image ? (
          <>
            <Image
              src={h.image.src}
              alt={h.image.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              quality={80}
              placeholder="blur"
              blurDataURL={h.image.blurDataURL}
              loading={priority ? "eager" : "lazy"}
              className="zoom-img object-cover"
              style={{ objectPosition: h.image.focus ?? "50% 30%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          </>
        ) : (
          <TypeArt words={h.type ?? [h.title]} />
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
          {h.years && <p className="mb-1.5 text-[0.8rem] tabular-nums tracking-wide text-white/65">{h.years}</p>}
          <h3 className="font-serif text-[1.75rem] leading-[1.05] sm:text-[2.1rem]">{h.title}</h3>
          {h.line && <p className="mt-2 max-w-[34ch] text-[0.95rem] leading-snug text-white/75">{h.line}</p>}
        </div>
        <span className="absolute right-5 top-5 grid size-9 place-items-center rounded-full bg-white/10 text-white opacity-0 backdrop-blur transition-all duration-500 group-hover:opacity-100 sm:right-7 sm:top-7">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
    </Tilt>
  );
}

/** Page images (brief covers) laid out as two loose sheets of paper on a dark stage. */
export function DocumentArt({
  docs,
  scrim = true,
  sizes = "(min-width: 768px) 22vw, 45vw",
}: {
  docs: Media[];
  scrim?: boolean;
  sizes?: string;
}) {
  const [back, front] = docs.length > 1 ? docs : [undefined, docs[0]];
  return (
    <div className="absolute inset-0 overflow-hidden bg-stage">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_80%_0%,rgba(201,169,110,0.3),transparent_60%),radial-gradient(60%_50%_at_10%_100%,rgba(255,255,255,0.05),transparent_70%)]" />
      {back && <Sheet doc={back} sizes={sizes} className="sheet-back left-[15%] top-[7%] w-[34%]" />}
      {front && (
        <Sheet doc={front} sizes={sizes} className={`sheet-front top-[11%] w-[34%] ${back ? "left-[48%]" : "left-[33%]"}`} />
      )}
      {scrim && <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />}
    </div>
  );
}

function Sheet({ doc, className, sizes }: { doc: Media; className: string; sizes: string }) {
  return (
    <div className={`sheet absolute aspect-[17/22] overflow-hidden rounded-[3px] bg-white ${className}`}>
      <Image src={doc.src} alt={doc.alt} fill sizes={sizes} quality={90} className="object-contain object-top" />
    </div>
  );
}

/** Typographic artwork for highlights that have no photo. */
export function TypeArt({ words }: { words: string[] }) {
  return (
    <div className="zoom-img absolute inset-0 overflow-hidden bg-stage">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_85%_0%,rgba(201,169,110,0.28),transparent_60%)]" />
      <div className="absolute inset-0 flex flex-col justify-start gap-1 p-6 pt-8 sm:p-9">
        {words.map((w, i) => (
          <span
            key={w}
            className={`font-serif leading-[0.95] tracking-tight ${
              i === 0
                ? "text-[clamp(2.2rem,5vw,3.6rem)] text-[#e4cf9f]"
                : "text-[clamp(1.6rem,3.4vw,2.5rem)] italic text-white/55"
            }`}
          >
            {w}
          </span>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
    </div>
  );
}

export function PaywallTag() {
  return (
    <span className="inline-flex items-center rounded-full border border-line px-2 py-0.5 text-[0.68rem] uppercase tracking-[0.08em] text-faint">
      Paywall
    </span>
  );
}

export function SectionHead({
  index,
  label,
  href,
  linkLabel,
  id,
}: {
  index?: string;
  label: string;
  id?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-5 sm:mb-10 sm:pb-6">
      <h2
        id={id}
        className="flex items-baseline gap-4 font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.02em]"
      >
        {index && <span className="font-sans text-sm tabular-nums tracking-normal text-faint">{index}</span>}
        {label}
      </h2>
      {href && (
        <Link
          href={href}
          className="group mb-1 inline-flex shrink-0 items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
        >
          {linkLabel}
          <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}
