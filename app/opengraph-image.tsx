import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { getSite } from "@/lib/content";

export const alt = "Nate Tinbite";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview: the first hero photo, the name in the site's serif, and the one-liner. */
export default async function OpenGraphImage() {
  const site = await getSite();
  const [regular, italic] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/InstrumentSerif-Italic.ttf")),
  ]);

  let photo: string | undefined;
  const first = site.hero.photos[0];
  if (first && !/^IMG_/i.test(first)) {
    try {
      const buf = await sharp(join(process.cwd(), "content", first)).rotate().resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 80 }).toBuffer();
      photo = `data:image/jpeg;base64,${buf.toString("base64")}`;
    } catch {}
  }
  const [firstName, ...rest] = site.name.split(" ");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#16181b" }}>
        {photo && (
          <img src={photo} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} />
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(14,15,17,0.92) 0%, rgba(14,15,17,0.65) 45%, rgba(14,15,17,0.15) 100%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 72px 72px", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Instrument Serif", fontSize: 150, lineHeight: 0.88, color: "#ecebe6" }}>
            <span>{firstName}</span>
            <span style={{ fontStyle: "italic" }}>{rest.join(" ")}</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "rgba(236,235,230,0.78)", maxWidth: 640, lineHeight: 1.35 }}>{site.oneLiner}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: regular, style: "normal", weight: 400 },
        { name: "Instrument Serif", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
