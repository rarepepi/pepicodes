import { getBlogPosts } from "@/data/blog";
import { DATA } from "@/data/resume";
import { useFixture } from "@/data/use-data";
import { formatDate } from "@/lib/utils";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: `Writing | ${DATA.name}` },
      {
        name: "description",
        content:
          "Notes from Pepi Martinez on software, crypto, economics, and building trustworthy systems.",
      },
    ],
  }),
  loader: async () =>
    (await getBlogPosts()).sort(
      (a, b) =>
        new Date(b.metadata.publishedAt).getTime() -
        new Date(a.metadata.publishedAt).getTime()
    ),
  component: BlogPage,
});

function BlogPage() {
  const loaded = Route.useLoaderData();
  const posts = useFixture()?.posts ?? loaded;

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <Link
        to="/"
        className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        ← cd ~
      </Link>

      <header className="border-b border-dashed pb-10 pt-10 sm:pb-14 sm:pt-14">
        <p className="font-mono text-xs">
          <span className="text-faint"># </span>writing
        </p>
        <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-6xl sm:leading-[1.02]">
          Ideas worth working through.
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          Notes on software, crypto, economics, and building systems that
          deserve trust.
        </p>
      </header>

      <section aria-label="Articles" className="divide-y divide-dashed">
        {posts.map((post) => (
          <Link
            key={post.slug}
            to="/blog/$slug"
            params={{ slug: post.slug }}
            className="group grid grid-cols-[minmax(0,1fr)] gap-3 py-7 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:grid-cols-[8.5rem_minmax(0,1fr)_1.25rem] sm:gap-6 sm:py-9"
          >
            <time
              dateTime={post.metadata.publishedAt}
              className="font-mono text-xs text-faint"
            >
              {formatDate(post.metadata.publishedAt)}
            </time>
            <div>
              <h2 className="text-balance text-xl font-semibold leading-snug tracking-[-0.025em] text-foreground decoration-border underline-offset-4 [overflow-wrap:anywhere] group-hover:underline group-active:underline sm:text-2xl">
                {post.metadata.title}
              </h2>
              {post.metadata.summary && (
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere] sm:text-base sm:leading-7">
                  {post.metadata.summary}
                </p>
              )}
            </div>
            <span
              aria-hidden
              className="hidden font-mono text-faint transition-[color,transform] duration-150 [transition-timing-function:ease,var(--ease-out)] group-hover:translate-x-0.5 group-hover:text-foreground group-active:text-foreground sm:block"
            >
              →
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
