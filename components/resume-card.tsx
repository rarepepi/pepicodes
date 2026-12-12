interface ResumeCardProps {
  logoUrl: string;
  altText: string;
  title: string;
  subtitle?: string;
  href?: string;
  badges?: readonly string[];
  period: string;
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
}: ResumeCardProps) => {
  return (
    <a
      href={href}
      className="group flex items-start gap-3.5 py-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      target="_blank"
    >
      <span className="relative grid size-9 flex-none place-items-center rounded-sm border bg-muted font-mono text-xs text-muted-foreground">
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
          <h3 className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-base font-medium tracking-tight decoration-border underline-offset-4 group-hover:underline group-active:underline">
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
              className="font-mono text-sm text-faint transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
            >
              {href && "↗"}
            </span>
          </h3>
          <div className="font-mono text-xs text-faint">
            {period.toLowerCase()}
          </div>
        </div>
        {subtitle && (
          <div className="mt-0.5 font-mono text-[13px] leading-5 text-muted-foreground">
            {subtitle.toLowerCase()}
          </div>
        )}
      </div>
    </a>
  );
};
