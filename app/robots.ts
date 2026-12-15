import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { url } = await getSite();
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${url}/sitemap.xml`, host: url };
}
