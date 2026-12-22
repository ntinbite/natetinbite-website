# natetinbite.com

Nate Tinbite's personal site. Next.js (App Router), TypeScript, Tailwind CSS and Framer Motion.
Every page is static and everything it shows comes from files in [`/content`](content). There is
no database and no CMS.

## Change something

Edit a file in `content/`, commit, and push to `main`. Vercel rebuilds and deploys on its own,
usually in about a minute. You can edit straight on github.com (open the file, click the pencil,
"Commit changes").

| To change… | Edit |
| --- | --- |
| Name, one-liner, bio, links, home section order | `content/site.yml` |
| Hero photos, or crossfade vs. collage | `hero:` in `content/site.yml` |
| A highlight's title, years, line, text or links | `content/highlights.yml` |
| A highlight's image | `image:` in `content/highlights.yml` (or `images:` in `content/overrides.yml`) |
| Pieces on the Writing page | `writing:` in `content/overrides.yml` (catalog IDs; sorted newest first) |
| The 3 pieces on the home page | `selectedWriting:` in `content/overrides.yml` |
| Headshot (About page and home page) | `aboutPhoto:` in `content/site.yml` (files in `content/portraits`); `homePhoto:` overrides it on the home page only |
| A catalog item's title or publication | `retitle:` in `content/overrides.yml` |
| Hide a catalog item everywhere | `hide:` in `content/overrides.yml` |
| News photos in the gallery | `galleryOutletPhotos:` in `content/overrides.yml` |
| Article snapshots on writing cards | `useSnapshots: true` in `content/site.yml` |

### Add a photo

1. Drop the image into `content/photos/` (JPG, PNG or WebP). It shows up in the Photos gallery
   with no code change.
2. Optional: add a file with the same name ending in `.yml` next to it, for example
   `content/photos/beach.yml`:

   ```yaml
   caption: Commencement
   date: 2025-05-29     # or just 2025
   alt: Nate in a graduation gown on the library steps
   order: 4             # lower numbers come first
   focus: 50% 30%       # optional: which part of the photo to keep when it's cropped
   ```

3. To put it in the hero, add `photos/beach.jpg` under `hero: photos:` in `content/site.yml`.
   To use it on a highlight tile, set `image: photos/beach.jpg` on that highlight.

### Change a highlight or its image

Open `content/highlights.yml`. Each highlight has a `title`, `years`, one `line` for the home tile,
two or three sentences of `body` for the Work page, an `image`, and `sources`: catalog IDs, best
first (the Work page shows up to five). `image` can be a file in `content/photos`
(`photos/name.jpg`) or a catalog image ID (`IMG_011`). For a filing or other document, put page
images in `content/documents` and list them under `documents` instead: they show as sheets of
paper. With neither, the tile is typographic and `type` sets the words on it. Reorder highlights by moving them in the file, or with `highlightOrder` in
`content/overrides.yml`.

### Substack tile photo

`substackImage` in `content/site.yml` sets the photo behind the big Substack tile. Once a post on
Substack has its own image, that image is shown instead.

### Change the bio

`bio`, `aboutShort` (the two sentences on the home page), `work` and `education` are all in
`content/site.yml`.

## Where things come from

- `content/Tinbite_Catalog.xlsx` is a trimmed copy of the research catalog, read at build time. Only
  the Catalog, Photos and My Writings sheets are kept, without the private columns (Notes, How found,
  Confidence, Name used, Usage note, Archived URL). Only the rows a highlight or `overrides.yml`
  points to appear on the site. Dates show as a year, or not at all.
- `content/images/` holds catalog photos, named by IMG ID. `content/photos/` holds your own photos.
  `content/writing-snapshots/` holds optional article snapshots named by WRIT ID (`_card.jpg`
  preferred).
- The Writing page's "New" section reads the Substack feed set in `links.substackFeed` and refreshes
  about hourly. Until the publication has posts, it shows a "Follow on Substack" tile. The build
  passes either way.
- Article text is never copied onto the site. Every piece links to the original, and paywalled
  pieces carry a small "paywall" label.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

`npm run dev` and `npm run build` first run `scripts/sync-content.mjs`, which copies images from
`content/` into `public/media/` (git-ignored) and records their sizes for `next/image`.

Preview the other hero style by adding `?hero=collage` or `?hero=crossfade` to the home page URL.

## Deploy

The site deploys on Vercel from this repository: import the repo in Vercel (framework preset
Next.js, no settings to change) and every push to `main` goes live. Pull requests get preview URLs.
