import React from "react";

interface ResumeCardProps {
  logoUrl: string;
  altText: string;
  title: string;
  subtitle?: string;
  href?: string;
  badges?: readonly string[];
  period: string;
  description?: string;
}

// A logo that fails to load (even before hydration) is hidden, and the
// initial behind it shows through.
function hideIfBroken(image: HTMLImageElement | null) {
  if (image?.complete && !image.naturalWidth) image.hidden = true;
}

export const ResumeCard = ({
  logoUrl,
  altText,
  title,
  subtitle,
  href,
  badges,
  period,
  description,
}: ResumeCardProps) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    // With no link, a click only toggles the description, if there is one.
    if (description || !href) e.preventDefault();
    if (description) setIsExpanded(!isExpanded);
  };

  return (
    <a
      href={href || "#"}
      className="group flex items-start gap-3 py-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      onClick={handleClick}
      target="_blank"
    >
      <span className="relative grid size-8 flex-none place-items-center rounded-sm border bg-muted font-mono text-xs text-muted-foreground">
        <span aria-hidden>{[...altText][0]}</span>
        <img
          ref={hideIfBroken}
          src={logoUrl}
          alt={altText}
          width={32}
          height={32}
          onError={(e) => (e.currentTarget.hidden = true)}
          className="absolute inset-0 size-full rounded-sm bg-muted object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 dark:bg-foreground"
        />
      </span>
      <div className="min-w-0 flex-grow">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-sm font-medium decoration-border underline-offset-4 group-hover:underline group-active:underline sm:text-base">
            <span className="[overflow-wrap:anywhere]">{title}</span>
            {badges?.map((badge) => (
              <span
                key={badge}
                className="whitespace-nowrap rounded-sm border px-1 font-mono text-[10px] text-muted-foreground"
              >
                {badge}
              </span>
            ))}
            <span
              aria-hidden
              className={`font-mono text-xs text-faint ${description ? "" : "transition-transform duration-150 ease-out group-hover:translate-x-0.5"}`}
            >
              {description ? (isExpanded ? "−" : "+") : href ? "↗" : null}
            </span>
          </h3>
          <div className="shrink-0 text-right font-mono text-[11px] text-faint sm:text-xs">
            {period.toLowerCase()}
          </div>
        </div>
        {subtitle && (
          <div className="mt-0.5 line-clamp-2 font-mono text-xs leading-5 text-muted-foreground">
            {subtitle.toLowerCase()}
          </div>
        )}
        {description && (
          <div
            className={`grid text-xs text-muted-foreground transition-[grid-template-rows,opacity,margin] duration-200 ease-out motion-reduce:transition-opacity sm:text-sm ${isExpanded ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
          >
            <div className="overflow-hidden [overflow-wrap:anywhere]">
              {description}
            </div>
          </div>
        )}
      </div>
    </a>
  );
};
