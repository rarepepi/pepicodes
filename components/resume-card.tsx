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
    if (description) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <a
      href={href || "#"}
      className="group flex items-start gap-3 py-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      onClick={handleClick}
      target="_blank"
    >
      <img
        src={logoUrl}
        alt={altText}
        width={32}
        height={32}
        className="size-8 flex-none rounded-sm border bg-muted object-cover grayscale transition-[filter] duration-200 group-hover:grayscale-0 dark:bg-foreground"
      />
      <div className="min-w-0 flex-grow">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="inline-flex min-w-0 items-baseline gap-1.5 text-sm font-medium decoration-border underline-offset-4 group-hover:underline sm:text-base">
            {title}
            {badges?.map((badge) => (
              <span
                key={badge}
                className="rounded-sm border px-1 font-mono text-[10px] text-muted-foreground"
              >
                {badge}
              </span>
            ))}
            <span
              aria-hidden
              className={`font-mono text-xs text-faint ${description ? "" : "transition-transform duration-150 group-hover:translate-x-0.5"}`}
            >
              {description ? (isExpanded ? "−" : "+") : "↗"}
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
            <div className="overflow-hidden">{description}</div>
          </div>
        )}
      </div>
    </a>
  );
};
