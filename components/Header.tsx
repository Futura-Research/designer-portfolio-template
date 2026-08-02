import Link from "next/link";
import { site } from "@/lib/content";

/* `compact: false` drops the item on narrow phones, where four links plus the
   name will not fit without pushing the page sideways. Everything stays
   reachable by scrolling, so nothing is lost. */
const NAV = [
  { label: "Work", href: "/#work", compact: true },
  { label: "Services", href: "/#services", compact: false },
  { label: "About", href: "/#about", compact: true },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/85 backdrop-blur-md">
      <div className="u-shell flex h-14 items-center justify-between gap-4 sm:h-16">
        <Link
          href="/"
          className="flex min-h-11 items-center truncate text-[length:var(--text-meta)] font-semibold tracking-[0.16em] text-bone uppercase"
        >
          {site.name}
        </Link>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-3.5 sm:gap-7">
            {NAV.map((item) => (
              <li key={item.href} className={item.compact ? undefined : "hidden sm:block"}>
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center text-[length:var(--text-micro)] tracking-[0.18em] text-bone-2 uppercase transition-colors hover:text-bone"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${site.email}`}
                className="flex min-h-9 items-center border border-line-2 px-2.5 text-[length:var(--text-micro)] tracking-[0.14em] text-bone uppercase transition-colors hover:border-bone hover:bg-bone hover:text-ink sm:px-3 sm:tracking-[0.18em]"
              >
                Email
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
