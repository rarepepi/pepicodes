import { ModeToggle } from "./mode-toggle";
import { useData } from "../data/use-data";
import { Link } from "@tanstack/react-router";

const LINK =
  "inline-flex min-h-10 items-center rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[status=active]:text-foreground";

export default function Navbar() {
  const DATA = useData();
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <nav className="shell flex min-h-16 items-center justify-between gap-2 font-mono text-xs sm:text-[13px]">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-sm font-bold tracking-tight sm:text-[15px]"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 20"
            className="w-5 max-[350px]:hidden sm:w-6"
            fill="currentColor"
          >
            <path d="M0 1h5v3h3v3h3v6H8v3H5v3H0v-4h3v-3h3V8H3V5H0zm12 14h12v4H12z" />
          </svg>
          <span>
            pepi<span className="text-faint">.codes</span>
          </span>
        </Link>
        <div className="flex items-center gap-3 min-[400px]:gap-5 sm:gap-8">
          <Link
            to="/"
            hash="work"
            className={`hidden sm:inline-flex ${LINK}`}
            activeOptions={{ includeHash: true }}
          >
            experience
          </Link>
          {DATA.navbar.map((item) => (
            <Link key={item.href} to={item.href} className={LINK}>
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-3 sm:gap-4">
            <span aria-hidden className="hidden h-4 w-px bg-border sm:block" />
            {Object.entries(DATA.contact.social)
              .filter(([, social]) => social.navbar)
              .map(([name, social]) => (
                <a
                  key={name}
                  href={social.url}
                  target="_blank"
                  aria-label={name}
                  className={`hidden w-6 justify-center md:inline-flex ${LINK}`}
                >
                  <social.icon className="size-4" />
                </a>
              ))}
            <ModeToggle className={LINK} />
          </div>
        </div>
      </nav>
    </header>
  );
}
