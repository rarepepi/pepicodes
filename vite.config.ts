import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import matter from "gray-matter";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { defineConfig, type Plugin } from "vite";
import { markdownToHTML } from "./lib/markdown.ts";

// Project cards are at most ~600px wide, so this covers 2x screens.
const PROJECT_IMAGE_MAX_WIDTH = 1200;
// The about photo (DATA.avatarUrl) is shown at most 240px wide.
const AVATAR_PATH = "me.jpeg";
const AVATAR_WIDTH = 480;

// Compiles content/*.mdx into { metadata, html } modules at build time.
function markdownPosts(): Plugin {
  return {
    name: "markdown-posts",
    enforce: "pre",
    async transform(code, id) {
      if (!id.endsWith(".mdx")) return;
      const { content, data } = matter(code);
      const html = await markdownToHTML(content);
      return {
        code: `export const metadata = ${JSON.stringify(data)};
export const html = ${JSON.stringify(html)};`,
        map: { mappings: "" },
      };
    },
  };
}

// Resizes and recompresses the build's copies of public/projects/*.png and
// the hero photo. The originals in public/ are untouched and the dev server
// serves them as-is.
function shrinkImages(): Plugin {
  return {
    name: "shrink-images",
    apply: "build",
    async writeBundle({ dir }) {
      if (this.environment.name !== "client" || !dir) return;
      const projectsDir = path.join(dir, "projects");
      const files = (await readdir(projectsDir)).filter((file) =>
        file.endsWith(".png")
      );
      await Promise.all(
        files.map(async (file) => {
          const filePath = path.join(projectsDir, file);
          const image = await sharp(filePath)
            .resize({
              width: PROJECT_IMAGE_MAX_WIDTH,
              withoutEnlargement: true,
            })
            .png({ palette: true, quality: 85 })
            .toBuffer();
          await writeFile(filePath, image);
        })
      );
      const avatarPath = path.join(dir, AVATAR_PATH);
      const avatar = await sharp(avatarPath)
        .resize({ width: AVATAR_WIDTH })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
      await writeFile(avatarPath, avatar);
    },
  };
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    markdownPosts(),
    shrinkImages(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      srcDirectory: "app",
      // Flat .html files (and no "/blog/" copy) so Cloudflare serves /blog
      // and redirects /blog/ to it, like Next did. Links to files in public/
      // (like /resume.pdf) are skipped: prerendering one rewrites it as text.
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoSubfolderIndex: false,
        filter: ({ path }) =>
          path === "/" || !(path.endsWith("/") || /\.\w+$/.test(path)),
      },
    }),
    viteReact(),
  ],
});
