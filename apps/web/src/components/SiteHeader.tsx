import { Link } from "react-router";
import { Logo } from "./Logo";
import { SoundThemeToggles } from "./Toggles";

/** Shared top bar for the browsing pages (home, subject, chapter). */
export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:py-5">
      <Logo />
      <SoundThemeToggles />
    </header>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-ink/50 dark:text-cream/50">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
          {index > 0 ? (
            <span aria-hidden="true" className="text-ink/25 dark:text-cream/25">
              /
            </span>
          ) : null}
          {item.to ? (
            <Link
              to={item.to}
              className="rounded-md transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/60 dark:hover:text-cream"
            >
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-ink dark:text-cream">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
