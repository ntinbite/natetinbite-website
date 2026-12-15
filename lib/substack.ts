import { XMLParser } from "fast-xml-parser";

export type Post = {
  title: string;
  url: string;
  date?: string;
  subtitle?: string;
  image?: string;
};

/**
 * Latest posts from the Substack publication's RSS feed. Refreshed about hourly (ISR).
 * Returns [] when the feed is missing, empty or unreachable, so the build never fails on it.
 */
export async function getSubstackPosts(feedUrl?: string, limit = 6): Promise<Post[]> {
  if (!feedUrl) return [];
  try {
    const res = await fetch(feedUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/rss+xml, application/xml;q=0.9, */*;q=0.5" },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    if (!xml.includes("<rss") && !xml.includes("<feed")) return [];

    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });
    const doc = parser.parse(xml);
    const raw = doc?.rss?.channel?.item;
    const items: Record<string, unknown>[] = Array.isArray(raw) ? raw : raw ? [raw] : [];

    return items.slice(0, limit).map((item) => {
      const enclosure = item.enclosure as { url?: string; type?: string } | undefined;
      const date = item.pubDate ? new Date(String(item.pubDate)) : undefined;
      return {
        title: String(item.title ?? "").trim(),
        url: String(item.link ?? ""),
        date: date && !Number.isNaN(date.valueOf()) ? date.toISOString() : undefined,
        subtitle: item.description ? stripHtml(String(item.description)).slice(0, 180) : undefined,
        image: enclosure?.type?.startsWith("image") ? enclosure.url : undefined,
      };
    }).filter((p) => p.title && p.url);
  } catch {
    return [];
  }
}

function stripHtml(s: string) {
  return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}
