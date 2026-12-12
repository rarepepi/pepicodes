import { AsciiImage } from "./ascii-image";
import { ProjectCover } from "./project-cover";

interface Props {
  title: string;
  href?: string;
  description: string;
  dates: string;
  tags: readonly string[];
  ascii: boolean;
  compact: boolean;
  image?: string;
  video?: string;
  priority: boolean;
  links?: readonly {
    type: string;
    href: string;
  }[];
}

const FOCUS =
  "rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

// The build writes an AVIF copy next to each public/projects/*.png (see
// shrinkImages in vite.config.ts). The dev server has none.
function avifCopy(image: string) {
  if (import.meta.env.DEV || !/^\/projects\/[^/]+\.png$/.test(image)) return;
  return image.replace(/\.png$/, ".avif");
}

export function ProjectCard({
  title,
  href,
  description,
  dates,
  tags,
  ascii,
  compact,
  image,
  video,
  priority,
  links,
}: Props) {
  const Heading = compact ? "h3" : "h2";
  const media = video ? (
    <video
      src={video}
      autoPlay
      loop
      muted
      playsInline
      className="pointer-events-none aspect-video w-full object-cover object-top grayscale"
    />
  ) : image && ascii ? (
    <AsciiImage
      src={image}
      avifSrc={avifCopy(image)}
      alt={title}
      priority={priority}
      className={compact ? "aspect-[2/1] w-full" : "aspect-video w-full"}
    />
  ) : image ? (
    <ProjectCover
      src={image}
      alt={title}
      avifSrc={avifCopy(image)}
      priority={priority}
    />
  ) : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border bg-card/40 transition-colors duration-200 hover:border-foreground/25 active:border-foreground/25">
      {media &&
        (href ? (
          <a
            href={href}
            aria-label={title}
            tabIndex={-1}
            className="block border-b"
          >
            {media}
          </a>
        ) : (
          <div className="border-b">{media}</div>
        ))}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="space-y-0.5">
          <Heading
            className={`font-mono font-semibold tracking-tight [overflow-wrap:anywhere] ${compact ? "text-sm" : "text-base"}`}
          >
            {href ? (
              <a href={href} className={FOCUS}>
                {title}
              </a>
            ) : (
              title
            )}
          </Heading>
          <time className="block font-mono text-xs text-faint">
            {/* "March 2025 - March 2025" reads as "March 2025". */}
            {dates.replace(/^(.+) - \1$/, "$1")}
          </time>
        </div>
        <div
          className={`text-pretty leading-relaxed text-muted-foreground [overflow-wrap:anywhere] ${compact ? "text-[13px]" : "text-sm"}`}
        >
          <p>{description}</p>
        </div>
        <div className="mt-auto space-y-3 pt-2">
          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-1">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-sm border px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
                >
                  {tag.toLowerCase()}
                </li>
              ))}
            </ul>
          )}
          {links && links.length > 0 ? (
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  className={`text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground ${FOCUS}`}
                >
                  {link.type.toLowerCase()} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          ) : !href ? (
            <p className="font-mono text-xs text-faint">private</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
