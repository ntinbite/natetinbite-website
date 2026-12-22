// Reads everything the site shows from /content at build time.
// No database, no CMS: YAML files, the catalog workbook and image folders.

import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import ExcelJS from "exceljs";
import YAML from "yaml";

const root = process.cwd();
const contentDir = path.join(root, "content");

/* ---------- types ---------- */

export type Media = {
  key: string;
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  alt: string;
  focus?: string;
};

export type SiteConfig = {
  name: string;
  oneLiner: string;
  url: string;
  hero: { style: "crossfade" | "collage"; photos: string[] };
  aboutShort: string;
  bio: string[];
  work: { role: string; org: string; note?: string }[];
  education: { school: string; degree: string }[];
  aboutPhoto?: string;
  homePhoto?: string;
  links: { substack: string; substackFeed?: string; linkedin: string };
  substackImage?: string;
  sections: string[];
  useSnapshots: boolean;
};

export type CatalogItem = {
  id: string;
  title: string;
  publication: string;
  url: string;
  year?: string;
  /** Sortable date as far as the catalog knows it: "2021-06-19", "2021-12" or "2021". */
  date?: string;
  paywalled: boolean;
  /** Written with others (the catalog's Type says co-authored, or it ran in a shared column). */
  coauthored: boolean;
  imageIds: string[];
};

export type Highlight = {
  id: string;
  title: string;
  years?: string;
  line?: string;
  body: string[];
  image?: Media;
  type?: string[];
  documents: Media[];
  sources: CatalogItem[];
  href: string;
};

export type GalleryPhoto = Media & {
  caption?: string;
  credit?: string;
  date?: string;
  order: number;
};

type Overrides = {
  retitle?: Record<string, { title?: string; publication?: string }>;
  hide?: string[];
  images?: Record<string, string>;
  highlightOrder?: string[];
  selectedWriting?: string[];
  writing?: string[];
  galleryOutletPhotos?: {
    id: string;
    caption?: string;
    credit?: string;
    date?: string | Date;
  }[];
};

/* ---------- small helpers ---------- */

async function readYaml<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(contentDir, file), "utf8");
    return (YAML.parse(raw) as T) ?? fallback;
  } catch {
    return fallback;
  }
}

function cellText(value: ExcelJS.CellValue): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    if ("richText" in value) return value.richText.map((r) => r.text).join("");
    if ("hyperlink" in value) return String(value.text ?? value.hyperlink ?? "");
    if ("result" in value) return String(value.result ?? "");
    if ("text" in value) return String((value as { text: unknown }).text ?? "");
  }
  return String(value).trim();
}

/** "2019-04-24", "2019-03", "2020 to 2022", "Unverified" -> "2019", "2019", "2020", undefined */
export function yearOf(raw?: string | Date | null): string | undefined {
  if (!raw) return undefined;
  const s = raw instanceof Date ? raw.toISOString() : String(raw);
  const m = s.match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : undefined;
}

/** "The Washington Post (Opinions)" -> "The Washington Post" */
function dateOf(raw?: string | Date | null): string | undefined {
  if (!raw) return undefined;
  const s = raw instanceof Date ? raw.toISOString() : String(raw);
  const m = s.match(/\b(?:19|20)\d{2}(?:-\d{2}(?:-\d{2})?)?\b/);
  return m ? m[0] : undefined;
}

function cleanPublication(raw: string): string {
  return raw.split(/ \(|;| \/ | - /)[0].trim();
}

/** Drops a trailing "(Opinion)" style note from a title. */
function cleanTitle(raw: string): string {
  return raw
    .replace(/\s*\((?:Opinion|[^()]*segment)\)\s*$/i, "")
    .replace(/^Opinion(?:\s*\(Rising Voices\))?:\s*/i, "")
    .trim();
}

/* ---------- loaders ---------- */

export const getSite = cache(async (): Promise<SiteConfig> => {
  const site = await readYaml<Partial<SiteConfig>>("site.yml", {});
  return {
    name: site.name ?? "Nate Tinbite",
    oneLiner: site.oneLiner ?? "",
    url: (site.url ?? "https://natetinbite.com").replace(/\/$/, ""),
    hero: {
      style: site.hero?.style === "collage" ? "collage" : "crossfade",
      photos: site.hero?.photos ?? [],
    },
    aboutShort: site.aboutShort ?? "",
    bio: site.bio ?? [],
    work: site.work ?? [],
    education: site.education ?? [],
    aboutPhoto: site.aboutPhoto,
    homePhoto: site.homePhoto,
    links: {
      substack: site.links?.substack ?? "https://substack.com/@natetinbite",
      substackFeed: site.links?.substackFeed,
      linkedin: site.links?.linkedin ?? "https://www.linkedin.com/in/natetinbite/",
    },
    substackImage: site.substackImage,
    sections: site.sections ?? ["highlights", "writing", "photos", "about"],
    useSnapshots: Boolean(site.useSnapshots),
  };
});

const getOverrides = cache(() => readYaml<Overrides>("overrides.yml", {}));

const getManifest = cache(async () => {
  try {
    const raw = await fs.readFile(path.join(root, ".content-cache", "media.json"), "utf8");
    return JSON.parse(raw) as Record<string, Omit<Media, "key" | "alt">>;
  } catch {
    return {};
  }
});

type Sheets = {
  catalog: Map<string, Record<string, string>>;
  photos: Map<string, Record<string, string>>;
  writings: Record<string, string>[];
};

/** Reads only the Catalog, Photos and My Writings sheets, matching columns by header name. */
const getWorkbook = cache(async (): Promise<Sheets> => {
  const empty: Sheets = { catalog: new Map(), photos: new Map(), writings: [] };
  const file = path.join(contentDir, "Tinbite_Catalog.xlsx");
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.readFile(file);
  } catch {
    return empty;
  }
  const rows = (name: string) => {
    const ws = wb.getWorksheet(name);
    if (!ws) return [] as Record<string, string>[];
    const headers: string[] = [];
    ws.getRow(1).eachCell((cell, col) => (headers[col] = cellText(cell.value)));
    const out: Record<string, string>[] = [];
    ws.eachRow((row, n) => {
      if (n === 1) return;
      const rec: Record<string, string> = {};
      row.eachCell((cell, col) => {
        if (headers[col]) rec[headers[col]] = cellText(cell.value);
      });
      out.push(rec);
    });
    return out;
  };
  return {
    catalog: new Map(
      rows("Catalog")
        .filter((r) => r["ID"])
        .map((r) => [r["ID"], r]),
    ),
    photos: new Map(
      rows("Photos")
        .filter((r) => r["Image ID"])
        .map((r) => [r["Image ID"], r]),
    ),
    writings: rows("My Writings"),
  };
});

export async function getCatalogItem(id: string): Promise<CatalogItem | undefined> {
  const [{ catalog }, overrides] = await Promise.all([getWorkbook(), getOverrides()]);
  if (overrides.hide?.includes(id)) return undefined;
  const row = catalog.get(id);
  if (!row || !row["URL"]) return undefined;
  const o = overrides.retitle?.[id] ?? {};
  return {
    id,
    title: o.title ?? cleanTitle(row["Title"] ?? ""),
    publication: o.publication ?? cleanPublication(row["Source/Publication"] ?? ""),
    url: row["URL"],
    year: yearOf(row["Date published"]),
    date: dateOf(row["Date published"]),
    paywalled: /^y/i.test(row["Paywalled?"] ?? ""),
    coauthored: /co-?authored|column/i.test(row["Type"] ?? ""),
    imageIds: (row["Linked image IDs"] ?? "").split(/[;,\s]+/).filter(Boolean),
  };
}

/**
 * Resolves an image reference to something next/image can render.
 * Accepts "photos/name.jpg", "images/file.jpg" or a catalog image ID such as "IMG_011".
 */
export async function getMedia(ref?: string, fallbackAlt = ""): Promise<Media | undefined> {
  if (!ref) return undefined;
  const manifest = await getManifest();
  let key = ref.replace(/^\/?(content\/)?/, "");
  let alt = fallbackAlt;

  if (/^IMG_\d+$/i.test(key)) {
    const { photos } = await getWorkbook();
    const row = photos.get(key.toUpperCase());
    const filename = row?.["Filename"];
    const found = filename
      ? `images/${filename}`
      : Object.keys(manifest).find((k) => k.startsWith(`images/${key.toUpperCase()}_`));
    if (!found) return undefined;
    alt = alt || row?.["Event or setting"] || "Nate Tinbite";
    key = found;
  }

  const entry = manifest[key];
  if (!entry) return undefined;
  const sidecar = key.startsWith("photos/") ? await readSidecar(key) : {};
  return {
    key,
    ...entry,
    alt: sidecar.alt ?? alt ?? "",
    focus: sidecar.focus,
  };
}

type Sidecar = {
  caption?: string;
  date?: string | Date;
  alt?: string;
  order?: number;
  focus?: string;
};

async function readSidecar(key: string): Promise<Sidecar> {
  const base = key.replace(/\.[^.]+$/, "");
  for (const ext of [".yml", ".yaml"]) {
    const s = await readYaml<Sidecar | null>(`${base}${ext}`, null);
    if (s) return s;
  }
  return {};
}

export const getHighlights = cache(async (): Promise<Highlight[]> => {
  const [raw, overrides] = await Promise.all([
    readYaml<
      {
        id: string;
        title: string;
        years?: string | number;
        line?: string;
        body?: string | string[];
        image?: string;
        type?: string[];
        documents?: (string | { src: string; alt?: string })[];
        sources?: string[];
        link?: string;
      }[]
    >("highlights.yml", []),
    getOverrides(),
  ]);

  const order = overrides.highlightOrder ?? [];
  const sorted = order.length
    ? [...raw].sort((a, b) => {
        const ia = order.indexOf(a.id);
        const ib = order.indexOf(b.id);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      })
    : raw;

  return Promise.all(
    sorted
      .filter((h) => !overrides.hide?.includes(h.id))
      .map(async (h) => {
        const sources = (await Promise.all((h.sources ?? []).slice(0, 5).map((id) => getCatalogItem(id)))).filter(
          (s): s is CatalogItem => Boolean(s),
        );
        const imageRef = overrides.images?.[h.id] ?? h.image;
        return {
          id: h.id,
          title: h.title,
          years: h.years != null ? String(h.years) : undefined,
          line: h.line,
          body: Array.isArray(h.body) ? h.body : h.body ? [h.body] : [],
          image: await getMedia(imageRef, h.title),
          type: h.type,
          documents: (
            await Promise.all(
              (h.documents ?? []).map((d) =>
                typeof d === "string" ? getMedia(d, `Brief cover: ${h.title}`) : getMedia(d.src, d.alt ?? h.title),
              ),
            )
          ).filter((m): m is Media => Boolean(m)),
          sources,
          href: h.link ?? `/work#${h.id}`,
        };
      }),
  );
});

export type WritingItem = CatalogItem & { snapshot?: Media };

export const getSelectedWriting = cache(async (): Promise<WritingItem[]> => {
  const [overrides, site, { writings }, manifest] = await Promise.all([getOverrides(), getSite(), getWorkbook(), getManifest()]);
  const ids = overrides.selectedWriting ?? [];
  const items = await Promise.all(
    ids.map(async (id) => {
      const item = await getCatalogItem(id);
      if (!item) return undefined;
      let snapshot: Media | undefined;
      if (site.useSnapshots) {
        const writ = writings.find((w) => (w["Linked Catalog ID"] ?? "").split(/[;,\s]+/).includes(id));
        const writId = writ?.["Writing ID"];
        if (writId) {
          const keys = Object.keys(manifest).filter((k) => k.startsWith(`writing-snapshots/${writId}_`));
          const pick = keys.find((k) => /_card\.\w+$/.test(k)) ?? keys.find((k) => !/_header\./.test(k)) ?? keys[0];
          if (pick) snapshot = await getMedia(pick, `Snapshot of “${item.title}”`);
        }
      }
      return { ...item, snapshot };
    }),
  );
  return items.filter((i): i is NonNullable<typeof i> => Boolean(i));
});

/** Everything Nate wrote or co-wrote (overrides.yml "writing"), newest first. */
export const getAllWriting = cache(async (): Promise<CatalogItem[]> => {
  const overrides = await getOverrides();
  const items = (await Promise.all((overrides.writing ?? []).map((id) => getCatalogItem(id)))).filter((i): i is CatalogItem =>
    Boolean(i),
  );
  return items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
});

export const getGallery = cache(async (): Promise<GalleryPhoto[]> => {
  const [manifest, overrides, { photos: photoSheet }] = await Promise.all([getManifest(), getOverrides(), getWorkbook()]);

  // Your own photos: everything in content/photos.
  const own = await Promise.all(
    Object.keys(manifest)
      .filter((k) => k.startsWith("photos/"))
      .map(async (key, i) => {
        const side = await readSidecar(key);
        const media = (await getMedia(key, "Photo of Nate Tinbite"))!;
        return {
          ...media,
          caption: side.caption,
          date: side.date ? String(side.date instanceof Date ? side.date.toISOString().slice(0, 10) : side.date) : undefined,
          order: side.order ?? 100 + i,
        } satisfies GalleryPhoto;
      }),
  );

  // Outlet photos: only the ones approved in overrides.yml.
  const outlet = (
    await Promise.all(
      (overrides.galleryOutletPhotos ?? []).map(async (p, i) => {
        const media = await getMedia(p.id, p.caption ?? photoSheet.get(p.id)?.["Event or setting"]);
        if (!media) return undefined;
        const date = p.date instanceof Date ? p.date.toISOString().slice(0, 10) : p.date;
        return {
          ...media,
          alt: p.caption ?? media.alt,
          caption: p.caption,
          credit: p.credit,
          date: date ? String(date) : undefined,
          order: 200 + i,
        } satisfies GalleryPhoto;
      }),
    )
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return [...own, ...outlet].sort((a, b) => a.order - b.order);
});

/** Interleaves your photos with outlet photos for the home page strip. */
export async function getPhotoStrip(count = 8): Promise<GalleryPhoto[]> {
  const all = await getGallery();
  const own = all.filter((p) => p.key.startsWith("photos/"));
  const outlet = all.filter((p) => !p.key.startsWith("photos/"));
  const mixed: GalleryPhoto[] = [];
  while (mixed.length < count && (own.length || outlet.length)) {
    if (outlet.length) mixed.push(outlet.shift()!);
    if (outlet.length && mixed.length < count) mixed.push(outlet.shift()!);
    if (own.length && mixed.length < count) mixed.push(own.shift()!);
  }
  return mixed;
}

export async function getHeroPhotos(): Promise<Media[]> {
  const site = await getSite();
  const list = await Promise.all(site.hero.photos.map((p) => getMedia(p, site.name)));
  return list.filter((m): m is Media => Boolean(m));
}
