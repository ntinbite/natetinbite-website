import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { url } = await getSite();
  return ["", "/work", "/writing", "/photos", "/about"].map((path) => ({
    url: `${url}${path}`,
    changeFrequency: path === "/writing" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
