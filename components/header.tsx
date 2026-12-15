"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ThemeToggle } from "./theme-toggle";
import { ArrowUpRight } from "./icons";

const nav = [
  { href: "/work", label: "Work" },
  { href: "/writing", label: "Writing" },
  { href: "/photos", label: "Photos" },
  { href: "/about", label: "About" },
];

export function Header({ name, substack }: { name: string; substack: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [heroImage, setHeroImage] = useState(true);
  const overHero = pathname === "/" && !scrolled;
  // White text only while the header floats over a full-bleed hero photo.
  const onImage = overHero && heroImage;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onMode = (e: Event) => setHeroImage((e as CustomEvent<string>).detail === "crossfade");
    window.addEventListener("heromode", onMode);
    return () => window.removeEventListener("heromode", onMode);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
        overHero ? "border-b border-transparent" : "border-b border-line bg-bg/75 backdrop-blur-xl"
      }`}
    >
      <div
        className={`mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8 ${
          onImage ? "text-white [&_button]:text-white/80" : ""
        }`}
      >
        <Link
          href="/"
          className={`font-serif text-[1.35rem] leading-none tracking-tight transition-opacity duration-500 ${
            overHero ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          aria-label={`${name}, home`}
          tabIndex={overHero ? -1 : 0}
        >
          {name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-full px-3 py-1.5 text-[0.9rem] transition-colors ${
                  active ? "" : onImage ? "text-white/75 hover:text-white" : "text-muted hover:text-fg"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-fg/[0.07]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
          <a
            href={substack}
            target="_blank"
            rel="noopener noreferrer"
            className={`ml-1 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[0.9rem] transition-colors ${
              onImage ? "text-white/75 hover:text-white" : "text-muted hover:text-fg"
            }`}
          >
            Substack
            <ArrowUpRight className="size-3.5" />
          </a>
          <span className="ml-1">
            <ThemeToggle />
          </span>
        </nav>

        <div className="flex items-center gap-1 sm:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="grid size-9 place-items-center rounded-full"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="border-t border-line bg-bg px-5 pb-8 pt-4 text-fg sm:hidden"
          >
            <ul className="flex flex-col">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="block py-3 font-serif text-3xl">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={substack} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 py-3 font-serif text-3xl">
                  Substack <ArrowUpRight className="size-5 text-muted" />
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
