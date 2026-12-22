import type { Metadata } from "next";
import { getMedia, getSite } from "./content";

/** Title, description, canonical address and share-preview text for one page. */
export async function pageMetadata(title: string, description: string, path: string): Promise<Metadata> {
  const site = await getSite();
  const full = `${title} · ${site.name}`;
  // A page that sets its own openGraph loses the site-wide preview image, so name it again.
  const image = { url: "/opengraph-image", width: 1200, height: 630, alt: site.name };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: full,
      description,
      url: `${site.url}${path}`,
      locale: "en_US",
      images: [image],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}

/** schema.org Person and WebSite data, so search engines know who the site is about. */
export async function personJsonLd() {
  const site = await getSite();
  const photo = await getMedia(site.aboutPhoto, site.name);
  const job = site.work[0];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        url: site.url,
        ...(photo ? { image: `${site.url}${photo.src}` } : {}),
        ...(job ? { jobTitle: job.role, worksFor: { "@type": "Organization", name: job.org } } : {}),
        alumniOf: site.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
        homeLocation: { "@type": "Place", name: "New York" },
        sameAs: [site.links.linkedin, site.links.substack].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        publisher: { "@id": `${site.url}/#person` },
      },
    ],
  };
}

/** Renders JSON-LD safely inside a script tag. */
export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
