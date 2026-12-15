import Image from "next/image";
import type { Media, WritingItem } from "@/lib/content";
import type { Post } from "@/lib/substack";
import { ArrowUpRight, SubstackIcon } from "./icons";
import { PaywallTag } from "./tiles";
import { Tilt } from "./tilt";

/** One published piece: publication, title, year. Links out to the original. */
export function WritingCard({ item, size = "md" }: { item: WritingItem; size?: "md" | "sm" }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="lift-soft group flex h-full gap-4 rounded-[18px] border border-line bg-card p-5 hover:border-fg/15 sm:p-6"
    >
      {item.snapshot && (
        <div className="relative hidden aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-raised sm:block">
          <Image
            src={item.snapshot.src}
            alt={item.snapshot.alt}
            fill
            sizes="112px"
            quality={70}
            className="zoom-img object-cover object-top"
          />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 text-[0.8rem] text-muted">
          <span className="truncate">{item.publication}</span>
          {item.year && (
            <>
              <span className="text-faint">·</span>
              <span className="tabular-nums">{item.year}</span>
            </>
          )}
          {item.paywalled && (
            <span className="ml-auto pl-2">
              <PaywallTag />
            </span>
          )}
        </div>
        <p className={`mt-2 font-serif leading-[1.15] ${size === "sm" ? "text-[1.3rem]" : "text-[1.5rem]"}`}>
          {item.title}
          <ArrowUpRight className="ml-1 inline size-4 -translate-y-0.5 text-faint transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-0.5 group-hover:text-fg" />
        </p>
      </div>
    </a>
  );
}

/** The large Substack tile: the latest post, or a Follow tile until there is one. */
export function SubstackFeature({ post, profile, image }: { post?: Post; profile: string; image?: Media }) {
  const href = post?.url ?? profile;
  return (
    <Tilt className="h-full" max={2.5}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="lift group relative flex min-h-[26rem] h-full flex-col justify-end overflow-hidden rounded-[18px] bg-stage p-6 text-white sm:min-h-[30rem] sm:p-9"
      >
        {post?.image ? (
          <>
            <Image src={post.image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="zoom-img object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
          </>
        ) : image ? (
          <>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              quality={80}
              placeholder="blur"
              blurDataURL={image.blurDataURL}
              className="zoom-img object-cover"
              style={{ objectPosition: image.focus ?? "50% 35%" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5" />
          </>
        ) : (
          <div className="zoom-img absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(201,169,110,0.32),transparent_65%),radial-gradient(70%_60%_at_0%_100%,rgba(255,255,255,0.06),transparent_70%)]" />
        )}

        <div className="relative">
          <p className="flex items-center gap-2 text-sm text-white/70">
            <SubstackIcon className="size-3.5" />
            {post ? "Latest on Substack" : "Substack"}
            {post?.date && (
              <>
                <span className="text-white/40">·</span>
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </time>
              </>
            )}
          </p>
          <p className="mt-4 max-w-[18ch] font-serif text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1]">
            {post ? post.title : "Follow on Substack"}
          </p>
          {post?.subtitle && <p className="mt-4 max-w-[46ch] text-white/70">{post.subtitle}</p>}
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-black transition-transform duration-300 group-hover:translate-x-0.5">
            {post ? "Read" : "Follow"}
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </a>
    </Tilt>
  );
}
