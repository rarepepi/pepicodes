import { DataToggle } from "@/components/data-toggle";
import Navbar from "@/components/navbar";
import { THEME_COLORS, ThemeProvider } from "@/components/theme-provider";
import { DATA } from "@/data/resume";
import {
  HeadContent,
  Link,
  Scripts,
  createRootRoute,
  useLocation,
} from "@tanstack/react-router";
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import monoLatin from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url";
import type { CSSProperties } from "react";
import appCss from "../globals.css?url";

// Both fonts are on every page, so they load alongside the stylesheet instead
// of after it, and most visits never show the fallback.
const fontPreloads = [interLatin, monoLatin].map((href) => ({
  rel: "preload",
  as: "font",
  type: "font/woff2",
  href,
  crossOrigin: "anonymous" as const,
}));

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // The dark theme is the default; ThemeProvider updates it on toggle.
      { name: "theme-color", content: THEME_COLORS.dark },
      { title: DATA.name },
      { name: "description", content: DATA.description },
      { property: "og:title", content: DATA.name },
      { property: "og:description", content: DATA.description },
      { property: "og:url", content: DATA.url },
      { property: "og:site_name", content: DATA.name },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${DATA.url}/og.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: `${DATA.name.toLowerCase()}, software engineer, currently building verifiable systems`,
      },
      { name: "robots", content: "index, follow" },
      {
        name: "googlebot",
        content:
          "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
      },
      { name: "twitter:title", content: DATA.name },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: `${DATA.url}/og.png` },
    ],
    links: [
      ...fontPreloads,
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico" },
    ],
    scripts: [
      {
        src: "https://static.cloudflareinsights.com/beacon.min.js",
        defer: true,
        "data-cf-beacon": '{"token": "4e7d79b944524a3980df696e96f933a6"}',
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-svh overflow-x-hidden bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <Navbar />
          {children}
          {import.meta.env.DEV && <DataToggle />}
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

// The missing path, answered the way a shell would.
function NotFound() {
  const { pathname } = useLocation();
  const line = (index: number) => ({ "--line": index }) as CSSProperties;

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Link
        to="/"
        className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        ← cd ~
      </Link>

      <header className="pt-10 sm:pt-14">
        <p className="font-mono text-xs">
          <span className="text-faint"># </span>error
        </p>
        <h1 className="mt-4 text-5xl font-semibold tracking-[-0.045em] sm:text-7xl">
          404
        </h1>
      </header>

      <div className="tty-print mt-10 space-y-1.5 break-all font-mono text-[13px]">
        <p>
          <span className="text-faint">$</span> cd {pathname}
        </p>
        <p className="tty-line text-muted-foreground" style={line(2)}>
          cd: no such file or directory: {pathname}
        </p>
        <p aria-hidden className="tty-line" style={line(4)}>
          <span className="text-faint">$</span>{" "}
          <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-blink bg-foreground motion-reduce:animate-none" />
        </p>
      </div>
    </main>
  );
}
