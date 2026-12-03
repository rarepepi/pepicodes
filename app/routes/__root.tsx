import Navbar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import appCss from "../globals.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: DATA.name },
      { name: "description", content: DATA.description },
      { property: "og:title", content: DATA.name },
      { property: "og:description", content: DATA.description },
      { property: "og:url", content: DATA.url },
      { property: "og:site_name", content: DATA.name },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: "website" },
      { name: "robots", content: "index, follow" },
      {
        name: "googlebot",
        content:
          "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1",
      },
      { name: "twitter:title", content: DATA.name },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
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
      <body className="min-h-screen overflow-x-hidden bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark">
          <TooltipProvider delayDuration={400} skipDelayDuration={300}>
            {children}
            <Navbar />
          </TooltipProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-4xl flex-col items-center justify-center px-5 text-center">
      <h1 className="text-4xl font-semibold tracking-[-0.05em]">404</h1>
      <p className="mt-3 text-muted-foreground">
        This page could not be found.
      </p>
    </main>
  );
}
