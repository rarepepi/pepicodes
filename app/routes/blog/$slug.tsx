import { getPost } from "@/data/blog";
import { DATA } from "@/data/resume";
import { formatDate } from "@/lib/utils";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => getPost({ data: params.slug }),
  head: ({ loaderData: post }) => {
    if (!post) return {};

    const {
      title,
      publishedAt: publishedTime,
      summary: description,
      image,
    } = post.metadata;
    const ogImage = image
      ? `${DATA.url}${image}`
      : `${DATA.url}/og?title=${title}`;

    return {
      meta: [
        { title: `${title} | ${DATA.name}` },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "article:published_time", content: publishedTime },
        { property: "og:url", content: `${DATA.url}/blog/${post.slug}` },
        { property: "og:image", content: ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
    };
  },
  component: Blog,
});

function Blog() {
  const post = Route.useLoaderData();

  return (
    <main
      id="blog"
      className="mx-auto w-full max-w-4xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12"
    >
      <div
        aria-hidden
        className="read-progress fixed inset-x-0 top-12 z-40 h-px bg-foreground"
      />
      <Link
        to="/blog"
        className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        ← cd ../writing
      </Link>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${DATA.url}${post.metadata.image}`
              : `${DATA.url}/og?title=${post.metadata.title}`,
            url: `${DATA.url}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: DATA.name,
            },
          }),
        }}
      />
      <header className="border-b border-dashed pb-10 pt-10 sm:pb-12 sm:pt-14">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span>
            <span className="text-faint"># </span>writing
          </span>
          <span className="text-faint">·</span>
          <time dateTime={post.metadata.publishedAt} className="text-faint">
            {formatDate(post.metadata.publishedAt)}
          </time>
        </div>
        <h1 className="mt-5 max-w-3xl text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-6xl sm:leading-[1.03]">
          {post.metadata.title}
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          {post.metadata.summary}
        </p>
      </header>

      <article
        className="prose prose-lg mx-auto max-w-3xl py-10 text-foreground dark:prose-invert sm:py-14 prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-[-0.025em] prose-h1:hidden prose-h2:mb-4 prose-h2:mt-12 prose-h2:text-2xl prose-h3:mt-8 prose-p:text-pretty prose-p:leading-8 prose-p:text-foreground/85 prose-a:font-medium prose-a:text-foreground prose-a:decoration-foreground/30 prose-a:underline-offset-4 hover:prose-a:decoration-foreground prose-strong:text-foreground prose-blockquote:border-foreground/30 prose-blockquote:text-muted-foreground prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:text-sm prose-code:font-medium prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-border/70 prose-pre:bg-card/80"
        dangerouslySetInnerHTML={{ __html: post.source }}
      />

      <footer className="border-t border-dashed pt-8">
        <Link
          to="/blog"
          className="rounded-sm font-mono text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          ← back to all writing
        </Link>
      </footer>
    </main>
  );
}
