import Image from "next/image";
import Link from "next/link";
import { getHeroPhotos, getHighlights, getMedia, getPhotoStrip, getSelectedWriting, getSite } from "@/lib/content";
import { getSubstackPosts } from "@/lib/substack";
import { Hero } from "@/components/hero";
import { HighlightTile, SectionHead } from "@/components/tiles";
import { Reveal } from "@/components/reveal";
import { SubstackFeature, WritingCard } from "@/components/writing";
import { PhotoStrip } from "@/components/photo-strip";
import { jsonLdScript, personJsonLd } from "@/lib/seo";

// Re-check the Substack feed about once an hour.
export const revalidate = 3600;

export default async function Home() {
  const site = await getSite();
  const [heroPhotos, highlights, selected, strip, posts, aboutPhoto, substackImage] = await Promise.all([
    getHeroPhotos(),
    getHighlights(),
    getSelectedWriting(),
    getPhotoStrip(8),
    getSubstackPosts(site.links.substackFeed, 1),
    getMedia(site.homePhoto ?? site.aboutPhoto, `Headshot of ${site.name}`),
    getMedia(site.substackImage, site.name),
  ]);
  const jsonLd = await personJsonLd();

  const sections: Record<string, React.ReactNode> = {
    highlights: (
      <section key="highlights" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHead label="Highlights" href="/work" linkLabel="All work" />
        </Reveal>
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-7">
          {highlights.map((h, i) => (
            <Reveal as="li" key={h.id} delay={(i % 2) * 0.08}>
              <HighlightTile h={h} priority={i < 2} />
            </Reveal>
          ))}
        </ul>
      </section>
    ),
    writing: (
      <section key="writing" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHead label="Writing" href="/writing" linkLabel="All writing" />
        </Reveal>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7">
          <Reveal className="lg:col-span-7">
            <SubstackFeature post={posts[0]} profile={site.links.substack} image={substackImage} />
          </Reveal>
          <ul className="grid gap-4 lg:col-span-5 lg:gap-5">
            {selected.slice(0, 3).map((item, i) => (
              <Reveal as="li" key={item.id} delay={0.06 * i}>
                <WritingCard item={item} size="sm" />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    ),
    photos: strip.length ? (
      <section key="photos" className="w-full">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Reveal>
            <SectionHead label="Photos" href="/photos" linkLabel="All photos" />
          </Reveal>
        </div>
        <PhotoStrip photos={strip} />
      </section>
    ) : null,
    about: (
      <section key="about" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHead label="About" />
        </Reveal>
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-8">
            <p className="font-serif text-[clamp(1.4rem,2.5vw,1.95rem)] leading-[1.25] tracking-[-0.005em]">{site.aboutShort}</p>
            <Link
              href="/about"
              className="lift-soft group mt-8 inline-flex items-center gap-2 rounded-full border border-line bg-card px-5 py-2.5 text-sm hover:border-fg/20"
            >
              More about Nate
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </Link>
          </Reveal>
          {aboutPhoto && (
            <Reveal className="hidden md:col-span-4 md:block" delay={0.1}>
              <Link href="/about" className="lift group relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-raised">
                <Image
                  src={aboutPhoto.src}
                  alt={aboutPhoto.alt}
                  fill
                  sizes="33vw"
                  quality={80}
                  placeholder="blur"
                  blurDataURL={aboutPhoto.blurDataURL}
                  className="zoom-img object-cover"
                  style={{ objectPosition: aboutPhoto.focus ?? "50% 50%" }}
                />
              </Link>
            </Reveal>
          )}
        </div>
      </section>
    ),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <Hero name={site.name} oneLiner={site.oneLiner} photos={heroPhotos} style={site.hero.style} />
      <div className="flex flex-col gap-32 pt-24 sm:gap-44 sm:pt-36">{site.sections.map((s) => sections[s]).filter(Boolean)}</div>
    </>
  );
}
