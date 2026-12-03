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
      <span className="hidden dark:inline">dark</span>
      <span className="dark:hidden">light</span>
    </button>
  );
}
