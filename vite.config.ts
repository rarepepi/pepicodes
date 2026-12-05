import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import matter from "gray-matter";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { defineConfig, type Plugin } from "vite";
import { markdownToHTML } from "./lib/markdown.ts";

// The PNG is the fallback for browsers without AVIF. Project cards are at
// most ~600px wide, so this covers 2x screens.
const PROJECT_IMAGE_MAX_WIDTH = 1200;
// Quality of the AVIF copies. 50 visibly softens the small text in the
// screenshots, which the hover reveal shows.
const PROJECT_IMAGE_AVIF_QUALITY = 60;
// The about photo (DATA.avatarUrl) is shown at most 240px wide.
const AVATAR_PATH = "me.jpeg";
const AVATAR_WIDTH = 480;
// Résumé logos (logoUrl in data/resume.tsx) are shown at 32px, so 96px covers
// 3x screens. Only the ones saved larger than that are listed.
const LOGO_PATHS = ["work/noramp.png", "nyu.jpg", "springer.png"];
const LOGO_WIDTH = 96;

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

// Resizes and recompresses the build's copies of public/projects/*.png (plus
// an AVIF copy of each), the hero photo and the oversized logos. The
// originals in public/ are untouched and the dev server serves them as-is
// (with no AVIF copies).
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
          const resized = sharp(await readFile(filePath)).resize({
            width: PROJECT_IMAGE_MAX_WIDTH,
            withoutEnlargement: true,
          });
          // The AVIF is the same size as the PNG, not a srcset of smaller
          // ones: AsciiImage samples the photo, and a smaller source gives
          // different ASCII.
          await resized
            .clone()
            .avif({ quality: PROJECT_IMAGE_AVIF_QUALITY })
            .toFile(filePath.replace(/\.png$/, ".avif"));
          const image = await resized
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
      await Promise.all(
        LOGO_PATHS.map(async (logo) => {
          const logoPath = path.join(dir, logo);
          const original = await readFile(logoPath);
          // Same format; sharp keeps the input's unless told otherwise.
          const resized = await sharp(original)
            .resize({ width: LOGO_WIDTH, withoutEnlargement: true })
            .toBuffer();
          if (resized.length < original.length) {
            await writeFile(logoPath, resized);
          }
        })
      );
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
