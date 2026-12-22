import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { getMedia, getSite } from "@/lib/content";
import { Reveal } from "@/components/reveal";
import { LinkedInIcon, SubstackIcon } from "@/components/icons";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata(
    "About",
    "Nate Tinbite is a Senior Vertical Performance Manager at Strategic Education, Inc., and a graduate of Cornell University and Harvard University.",
    "/about",
  );
}

export default async function AboutPage() {
  const site = await getSite();
  const photo = await getMedia(site.aboutPhoto, `Headshot of ${site.name}`);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Reveal>
            <h1 className="font-serif text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-[-0.02em]">About</h1>
          </Reveal>
          <div className="mt-12 space-y-6">
            {site.bio.map((p, i) => (
              <Reveal key={p.slice(0, 24)} delay={0.06 * i}>
                <p
                  className={
                    i === 0 ? "font-serif text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.2]" : "text-lg leading-relaxed text-muted"
                  }
                >
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16">
            <h2 className="mb-2 text-sm uppercase tracking-[0.16em] text-muted">Work</h2>
            <dl className="border-t border-line">
              {site.work.map((w) => (
                <div key={w.org} className="grid grid-cols-1 gap-1 border-b border-line py-5 sm:grid-cols-3 sm:gap-6">
                  <dt className="font-serif text-xl">{w.org}</dt>
                  <dd className="sm:col-span-2">
                    <span className="block">{w.role}</span>
                    {w.note && <span className="mt-1 block text-[0.95rem] leading-relaxed text-muted">{w.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal className="mt-14">
            <h2 className="mb-2 text-sm uppercase tracking-[0.16em] text-muted">Education</h2>
            <dl className="border-t border-line">
              {site.education.map((e) => (
                <div key={e.school} className="grid grid-cols-1 gap-1 border-b border-line py-5 sm:grid-cols-3 sm:gap-6">
                  <dt className="font-serif text-xl">{e.school}</dt>
                  <dd className="sm:col-span-2 text-muted">{e.degree}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal className="mt-14 flex flex-wrap gap-3">
            <a
              href={site.links.substack}
              target="_blank"
              rel="noopener noreferrer"
              className="lift-soft inline-flex items-center gap-2 rounded-full border border-line bg-card px-5 py-2.5 text-sm hover:border-fg/20"
            >
              <SubstackIcon className="size-3.5" /> Substack
            </a>
            <a
              href={site.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="lift-soft inline-flex items-center gap-2 rounded-full border border-line bg-card px-5 py-2.5 text-sm hover:border-fg/20"
            >
              <LinkedInIcon className="size-3.5" /> LinkedIn
            </a>
          </Reveal>
        </div>

        {photo && (
          <Reveal className="order-first lg:order-none lg:col-span-5 lg:pt-6" delay={0.1}>
            <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5] rounded-[18px] bg-raised shadow-card lg:sticky lg:top-28">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                preload
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={80}
                placeholder="blur"
                blurDataURL={photo.blurDataURL}
                className="object-cover"
                style={{ objectPosition: photo.focus ?? "50% 30%" }}
              />
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
}
