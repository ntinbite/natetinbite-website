// Copies images from /content into /public/media so Next.js can serve and optimize them,
// and records each image's size and a tiny blur preview in .content-cache/media.json.
// Runs automatically before `next dev` and `next build`. Nothing here needs editing when
// you add a photo: drop the file into content/photos and it is picked up.

import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const contentDir = path.join(root, "content");
const publicDir = path.join(root, "public", "media");
const cacheDir = path.join(root, ".content-cache");
const folders = ["photos", "portraits", "images", "documents", "writing-snapshots"];
const imageExt = /\.(jpe?g|png|webp|avif)$/i;

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

const manifest = {};

for (const folder of folders) {
  const src = path.join(contentDir, folder);
  const dest = path.join(publicDir, folder);
  await fs.rm(dest, { recursive: true, force: true });
  await fs.mkdir(dest, { recursive: true });
  if (!(await exists(src))) continue;

  const files = (await fs.readdir(src)).filter((f) => imageExt.test(f)).sort();
  for (const file of files) {
    const from = path.join(src, file);
    await fs.copyFile(from, path.join(dest, file));
    try {
      const img = sharp(from).rotate();
      const meta = await img.metadata();
      const rotated = (meta.orientation ?? 1) >= 5;
      const width = rotated ? meta.height : meta.width;
      const height = rotated ? meta.width : meta.height;
      const blur = await sharp(from).rotate().resize(16).blur(1).jpeg({ quality: 50 }).toBuffer();
      manifest[`${folder}/${file}`] = {
        src: `/media/${folder}/${encodeURIComponent(file)}`,
        width,
        height,
        blurDataURL: `data:image/jpeg;base64,${blur.toString("base64")}`,
      };
    } catch (err) {
      console.warn(`[sync-content] skipped ${folder}/${file}: ${err.message}`);
    }
  }
}

await fs.mkdir(cacheDir, { recursive: true });
await fs.writeFile(path.join(cacheDir, "media.json"), JSON.stringify(manifest, null, 2));
console.log(`[sync-content] ${Object.keys(manifest).length} images ready`);
