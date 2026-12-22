import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { getHighlights } from "@/lib/content";
import { Reveal } from "@/components/reveal";
import { DocumentArt, PaywallTag, TypeArt } from "@/components/tiles";
import { ArrowUpRight } from "@/components/icons";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata(
    "Work",
    "The big things: the school board, gun violence prevention, a Supreme Court brief, writing and more.",
    "/work",
  );
}

export default async function WorkPage() {
  const highlights = await getHighlights();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
      <Reveal>
        <h1 className="font-serif text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-[-0.02em]">Work</h1>
      </Reveal>

      {/* Index of highlights */}
      <Reveal delay={0.08}>
        <nav aria-label="Highlights" className="mt-10 flex flex-wrap gap-2">
          {highlights.map((h) => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className="rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-muted shadow-soft transition-colors hover:border-fg/20 hover:text-fg"
            >
              {h.title}
            </a>
          ))}
        </nav>
      </Reveal>

      <div className="mt-20 flex flex-col gap-28 sm:mt-28 sm:gap-40">
        {highlights.map((h, i) => (
          <section
            key={h.id}
            id={h.id}
            aria-labelledby={`${h.id}-title`}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14"
          >
            <Reveal className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <div className="group relative aspect-[4/3] overflow-hidden rounded-[18px] bg-raised shadow-card lg:sticky lg:top-28">
                {h.documents.length > 0 ? (
                  <DocumentArt docs={h.documents} scrim={false} sizes="(min-width: 1024px) 24vw, 42vw" />
                ) : h.image ? (
                  <Image
                    src={h.image.src}
                    alt={h.image.alt}
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    quality={80}
                    placeholder="blur"
                    blurDataURL={h.image.blurDataURL}
                    className="zoom-img object-cover"
                    style={{ objectPosition: h.image.focus ?? "50% 30%" }}
                  />
                ) : (
                  <TypeArt words={h.type ?? [h.title]} />
                )}
              </div>
            </Reveal>

            <Reveal className={`flex flex-col justify-center lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`} delay={0.08}>
              <p className="text-sm tabular-nums text-muted">
                {String(i + 1).padStart(2, "0")}
                {h.years && <span className="text-faint"> · {h.years}</span>}
              </p>
              <h2
                id={`${h.id}-title`}
                className="mt-3 font-serif text-[clamp(2.2rem,4.4vw,3.4rem)] leading-[1] tracking-[-0.01em]"
              >
                {h.title}
              </h2>
              <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-muted">
                {h.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>

              {h.sources.length > 0 && (
                <ul className="mt-8 grid gap-2.5">
                  {h.sources.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lift-soft group flex items-start gap-3 rounded-[14px] border border-line bg-card px-4 py-3.5 hover:border-fg/15"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 text-[0.78rem] text-muted">
                            <span className="truncate font-medium text-fg/85">{s.publication}</span>
                            {s.year && <span className="tabular-nums text-faint">{s.year}</span>}
                            {s.paywalled && <PaywallTag />}
                          </span>
                          <span className="mt-1 block text-[0.95rem] leading-snug text-muted transition-colors group-hover:text-fg">
                            {s.title}
                          </span>
                        </span>
                        <ArrowUpRight className="mt-1 size-4 shrink-0 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              {h.href.startsWith("/") && !h.href.startsWith("/work") && (
                <Link
                  href={h.href}
                  className="lift-soft group mt-8 inline-flex items-center gap-2 self-start rounded-full border border-line bg-card px-5 py-2.5 text-sm hover:border-fg/20"
                >
                  {h.href === "/about" ? "About me" : "More"}
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </Link>
              )}
              {h.id === "writing" && (
                <Link
                  href="/writing"
                  className="lift-soft group mt-8 inline-flex items-center gap-2 self-start rounded-full border border-line bg-card px-5 py-2.5 text-sm hover:border-fg/20"
                >
                  All writing
                  <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </Link>
              )}
            </Reveal>
          </section>
        ))}
      </div>
    </div>
  );
}
