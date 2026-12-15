import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-5 pt-32 sm:px-8">
      <p className="text-sm uppercase tracking-[0.16em] text-muted">404</p>
      <h1 className="mt-4 font-serif text-[clamp(2.6rem,7vw,5rem)] leading-[0.95]">This page isn&apos;t here.</h1>
      <Link href="/" className="mt-10 inline-flex w-fit items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm hover:border-fg/30">
        Back home →
      </Link>
    </div>
  );
}
