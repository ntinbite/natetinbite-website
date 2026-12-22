import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { getGallery } from "@/lib/content";
import { Gallery } from "@/components/gallery";
import { Reveal } from "@/components/reveal";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("Photos", "Photos of Nate Tinbite.", "/photos");
}

export default async function PhotosPage() {
  const photos = await getGallery();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-32 sm:px-8 sm:pt-40">
      <Reveal>
        <h1 className="font-serif text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] tracking-[-0.02em]">Photos</h1>
      </Reveal>
      <div className="mt-14 sm:mt-20">
        <Gallery photos={photos} />
      </div>
    </div>
  );
}
