import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

type Metadata = {
  title: string;
  publishedAt: string;
  summary: string;
  image?: string;
};

// The markdownPosts() plugin in vite.config.ts compiles each .mdx file to
// { metadata, html } at build time, so the Worker never reads the filesystem.
const files = import.meta.glob<{ metadata: Metadata; html: string }>(
  "../content/*.mdx",
  { eager: true }
);

const posts = Object.entries(files).map(([file, { metadata, html }]) => ({
  slug: file.slice(file.lastIndexOf("/") + 1, -".mdx".length),
  metadata,
  source: html,
}));

export const getPost = createServerFn()
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const post = posts.find((post) => post.slug === slug);
    if (!post) throw notFound();
    return post;
  });

export const getBlogPosts = createServerFn().handler(() =>
  posts.map(({ slug, metadata }) => ({ slug, metadata }))
);
