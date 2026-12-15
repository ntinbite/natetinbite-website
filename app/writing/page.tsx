import type { Metadata } from "next";
import Image from "next/image";
import { getMedia, getSelectedWriting, getSite } from "@/lib/content";
import { getSubstackPosts } from "@/lib/substack";
import { Reveal } from "@/components/reveal";
import { SubstackFeature } from "@/components/writing";
import { PaywallTag, SectionHead } from "@/components/tiles";
import { ArrowUpRight } from "@/components/icons";

export const metadata: Metadata = {
  title: "Writing",
  description: "New writing on Substack, and selected pieces from The Washington Post, Bethesda Magazine and more.",
  alternates: { canonical: "/writing" },
};

// Pull new Substack posts about once an hour.
export const revalidate = 3600;

export default async function WritingPage() {
  const site = await getSite();
  const [posts, selected, substackImage] = await Promise.all([
    getSubstackPosts(site.links.substackFeed, 6),
    getSelectedWriting(),
    getMedia(site.substackImage, site.name),
  ]);
  const [latest, ...rest] = posts;

  return (
    <div className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
      <Reveal>
        <h1 className="font-serif text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-[-0.02em]">Writing</h1>
      </Reveal>

      <section aria-labelledby="new" className="mt-16 sm:mt-24">
        <Reveal>
          <SectionHead id="new" label="New" />
        </Reveal>
        <Reveal>
          <SubstackFeature post={latest} profile={site.links.substack} image={substackImage} />
        </Reveal>
        {rest.length > 0 && (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p, i) => (
              <Reveal as="li" key={p.url} delay={0.05 * i}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lift-soft group flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-card hover:border-fg/15"
                >
                  {p.image && (
                    <div className="relative aspect-[16/9] overflow-hidden bg-raised">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, 100vw"
                        className="zoom-img object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    {p.date && (
                      <time dateTime={p.date} className="text-[0.8rem] text-muted">
                        {new Date(p.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </time>
                    )}
                    <p className="mt-1.5 font-serif text-[1.35rem] leading-tight">{p.title}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="selected" className="mt-24 sm:mt-32">
        <Reveal>
          <SectionHead id="selected" label="Selected" />
        </Reveal>
        <ul className="-mt-8 sm:-mt-10">
          {selected.map((item, i) => (
            <Reveal as="li" key={item.id} delay={0.04 * i} className="border-b border-line">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-1 items-baseline gap-x-8 gap-y-1.5 py-6 sm:grid-cols-12 sm:py-7"
              >
                <span className="flex items-center gap-2 text-sm text-muted sm:col-span-3">{item.publication}</span>
                <span className="flex items-start gap-4 sm:col-span-8">
                  {item.snapshot && (
                    <span className="relative hidden aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md bg-raised sm:block">
                      <Image
                        src={item.snapshot.src}
                        alt={item.snapshot.alt}
                        fill
                        sizes="96px"
                        quality={70}
                        className="object-cover object-top"
                      />
                    </span>
                  )}
                  <span className="font-serif text-[1.45rem] leading-[1.15] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 sm:text-[1.7rem]">
                    {item.title}
                    {item.paywalled && (
                      <span className="ml-3 inline-block align-middle">
                        <PaywallTag />
                      </span>
                    )}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-3 text-sm tabular-nums text-muted sm:col-span-1 sm:justify-end">
                  {item.year}
                  <ArrowUpRight className="size-4 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </section>
    </div>
  );
}
