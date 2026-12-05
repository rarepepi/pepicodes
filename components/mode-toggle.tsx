import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

// The label comes from the html element's class, which next-themes sets
// before the page paints, so it is right on first render.
export function ModeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  // The new theme scans in from the top of the screen (see globals.css). With
  // reduced motion the browser's default crossfade plays instead.
  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition) return setTheme(next);
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  };

  return (
    <button
      type="button"
      className={`flex items-center gap-1.5 ${className}`}
      aria-label="Toggle Theme"
      onClick={toggle}
    >
      <span className="size-2 rounded-full border border-current dark:bg-current" />
      {/* Both labels share one cell, so the button keeps the wider one's
          width and the links beside it don't move on toggle. */}
      <span className="inline-grid">
        <span className="invisible col-start-1 row-start-1 dark:visible">
          dark
        </span>
        <span className="col-start-1 row-start-1 dark:invisible">light</span>
      </span>
    </button>
  );
}
