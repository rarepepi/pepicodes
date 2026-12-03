# Pepi.codes Portfolio

Built with [TanStack Start](https://tanstack.com/start) and [Tailwind CSS](https://tailwindcss.com/), deployed on Cloudflare Workers.

# Features

- Setup only takes a few minutes by editing the [single config file](./data/resume.tsx)
- Built using TanStack Start, React, TypeScript, and Tailwind CSS, with no component library
- ASCII visuals (hero field, hex globe, project thumbnails) are drawn on canvas
- The brand, theme and motion rules are written down in [`DESIGN.md`](./DESIGN.md)
- Includes a blog: posts are Markdown files in [`content/`](./content)
- Responsive for different devices
- Pages are prerendered at build time and served from Cloudflare Workers
- Project screenshots in `public/projects/` and the profile photo are resized and compressed at build time

# Getting Started Locally

1. Clone this repository to your local machine:

   ```bash
   git clone https://github.com/rarepepi/pepicodes
   ```

2. Move to the cloned directory

   ```bash
   cd pepicodes
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Start the local server at http://localhost:5173:

   ```bash
   pnpm dev
   ```

5. Open the [config file](./data/resume.tsx) and make changes

# Scripts

| Command           | What it does                                                   |
| ----------------- | -------------------------------------------------------------- |
| `pnpm dev`        | Start the dev server                                           |
| `pnpm build`      | Build and prerender the site, then type-check                  |
| `pnpm preview`    | Serve the production build locally in workerd                  |
| `pnpm lint`       | Lint with [oxlint](https://oxc.rs/docs/guide/usage/linter)     |
| `pnpm fmt`        | Format with [oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| `pnpm run deploy` | Build and deploy to Cloudflare Workers                         |

# Deploy

```bash
pnpm exec wrangler login
pnpm run deploy
```

# License

Licensed under the [MIT license](./LICENSE).
