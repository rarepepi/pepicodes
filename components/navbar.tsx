import { ModeToggle } from "./mode-toggle";
import { useData } from "../data/use-data";
import { Link } from "@tanstack/react-router";

const LINK =
  "rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[status=active]:text-foreground";

function Divider() {
  return <span className="hidden h-4 w-px bg-border sm:block" />;
}

export default function Navbar() {
  const DATA = useData();
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
      <nav className="mx-auto flex min-h-12 max-w-5xl flex-wrap items-center justify-between gap-x-4 px-5 font-mono text-[13px] sm:px-8">
        <Link
          to="/"
          className="rounded-sm font-semibold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          pepi<span className="text-faint">.codes</span>
        </Link>
        <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5">
          {DATA.navbar.map((item) => (
            <Link key={item.href} to={item.href} className={LINK}>
              {item.label}
            </Link>
          ))}
          <Divider />
          {Object.entries(DATA.contact.social)
            .filter(([, social]) => social.navbar)
            .map(([name, social]) => (
              <a
                key={name}
                href={social.url}
                target="_blank"
                aria-label={name}
                className={`hidden sm:block ${LINK}`}
              >
                <social.icon className="size-3.5" />
              </a>
            ))}
          <Divider />
          <ModeToggle className={LINK} />
        </div>
      </nav>
    </header>
  );
}
