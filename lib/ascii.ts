// Shared helpers for the canvas-drawn ASCII pieces (hero field, globe,
// project thumbnails). They draw in the theme's foreground colour and redraw
// when the theme changes.

export const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

export function themeColor(name: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${name}`)
    .trim();
  return `hsl(${value})`;
}

export function onThemeChange(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

// A stable pseudo-random number in [0, 1] for a pair of integers.
export function hash(x: number, y: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Sizes the canvas for the screen's pixel density and returns a context that
// draws in CSS pixels.
export function fitCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Calls `frame` on every animation frame while `element` is on screen.
export function animateWhileVisible(
  element: Element,
  frame: (time: number) => void
) {
  let raf = 0;
  const loop = (time: number) => {
    frame(time);
    raf = requestAnimationFrame(loop);
  };
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) raf = requestAnimationFrame(loop);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}
