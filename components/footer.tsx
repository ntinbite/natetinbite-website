import { LinkedInIcon, SubstackIcon } from "./icons";

export function Footer({ name, substack, linkedin }: { name: string; substack: string; linkedin: string }) {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pb-10 pt-24 sm:px-8">
      <div className="flex items-center justify-between border-t border-line pt-6">
        <p className="font-serif text-lg">{name}</p>
        <div className="flex items-center gap-1">
          <a
            href={substack}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Substack"
            className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:text-fg"
          >
            <SubstackIcon className="size-[15px]" />
          </a>
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:text-fg"
          >
            <LinkedInIcon className="size-[15px]" />
          </a>
        </div>
      </div>
    </footer>
  );
}
