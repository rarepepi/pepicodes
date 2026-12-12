import {
  MONO,
  fitCanvas,
  onThemeChange,
  reducedMotion,
  themeColor,
} from "@/lib/ascii";
import { useEffect, useRef } from "react";

const CELL_W = 6;
const CELL_H = 10;
const FONT_SIZE = 9;
const RAMP = " .:-=+*#%@";
const SCRAMBLE_MS = 700;
const HOLD_MS = 120;

// Each image scrambles once per visit, so coming back to a page just shows it.
const scrambled = new Set<string>();

interface Props {
  src: string;
  // An AVIF copy of src, for browsers that support it.
  avifSrc?: string;
  alt: string;
  priority?: boolean;
  className?: string;
}

// Shows an image as ASCII. On hover the ASCII wipes away to the real image.
// On touch, pressing and holding does the same.
//
// Each cell's density is how far its brightness is from the image's median,
// so a screenshot's background drops out and its content stays, in either
// theme.
export function AsciiImage({
  src,
  avifSrc,
  alt,
  priority = false,
  className = "",
}: Props) {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = imageRef.current!;
    const canvas = canvasRef.current!;
    let values: Float32Array | undefined;
    let ctx: CanvasRenderingContext2D | undefined;
    let color = "";
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let played = reducedMotion() || scrambled.has(src);

    const sample = () => {
      ({ width, height } = canvas.getBoundingClientRect());
      ctx = fitCanvas(canvas, width, height);
      color = themeColor("foreground");
      cols = Math.floor(width / CELL_W);
      rows = Math.floor(height / CELL_H);
      if (!cols || !rows) return;
      // Crop like object-cover with object-top.
      const scale = Math.max(
        width / image.naturalWidth,
        height / image.naturalHeight
      );
      const sw = width / scale;
      const sh = height / scale;
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true })!;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(
        image,
        (image.naturalWidth - sw) / 2,
        0,
        sw,
        sh,
        0,
        0,
        cols,
        rows
      );
      const pixels = sctx.getImageData(0, 0, cols, rows).data;
      const luma = new Float32Array(cols * rows);
      for (let i = 0; i < luma.length; i++) {
        luma[i] =
          (0.2126 * pixels[i * 4] +
            0.7152 * pixels[i * 4 + 1] +
            0.0722 * pixels[i * 4 + 2]) /
          255;
      }
      const median = luma.slice().sort()[luma.length >> 1];
      const spread = luma.map((l) => Math.abs(l - median));
      const top = spread.slice().sort()[Math.floor(spread.length * 0.97)] || 1;
      values = spread.map((d) => Math.min(1, d / top));
    };

    const draw = (progress = 1) => {
      if (!values || !ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      const ox = (width - cols * CELL_W) / 2 + CELL_W / 2;
      const oy = (height - rows * CELL_H) / 2 + CELL_H / 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const value = values[row * cols + col];
          let glyph = RAMP[Math.round(value * (RAMP.length - 1))];
          if (glyph === " ") continue;
          let alpha = 0.18 + value * 0.82;
          // While scrambling, each cell settles at its own random moment.
          if (progress < 1 && Math.random() * 0.6 + 0.4 > progress) {
            glyph = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];
            alpha *= 0.5;
          }
          ctx.globalAlpha = alpha;
          ctx.fillText(glyph, ox + col * CELL_W, oy + row * CELL_H);
        }
      }
    };

    const render = () => {
      if (!image.complete || !image.naturalWidth) return;
      sample();
      if (played) return draw();
      played = true;
      scrambled.add(src);
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / SCRAMBLE_MS);
        draw(progress);
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    // Wait for the font, and for the card to scroll into view so the
    // scramble is seen.
    let fontReady = false;
    let seen = false;
    const tryRender = () => {
      if (fontReady && seen) render();
    };
    const resizeObserver = new ResizeObserver(tryRender);
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen = true;
        viewObserver.disconnect();
        tryRender();
      },
      { threshold: 0.2 }
    );
    // Touch has no hover, so pressing and holding shows the photo and letting
    // go brings the ASCII back. The reveal waits HOLD_MS so a scroll that
    // starts on the image doesn't flash the photo (the browser cancels the
    // pointer once the scroll starts). A hold doesn't open the link or the
    // long-press menu.
    const wrapper = canvas.parentElement!;
    let holdTimer = 0;
    let held = false;
    const hold = (event: PointerEvent) => {
      held = false;
      if (event.pointerType === "mouse") return;
      holdTimer = window.setTimeout(() => {
        held = true;
        canvas.setAttribute("data-revealed", "");
      }, HOLD_MS);
    };
    const release = () => {
      clearTimeout(holdTimer);
      canvas.removeAttribute("data-revealed");
    };
    const swallow = (event: Event) => {
      if (held) event.preventDefault();
    };
    wrapper.addEventListener("pointerdown", hold);
    wrapper.addEventListener("pointerup", release);
    wrapper.addEventListener("pointercancel", release);
    wrapper.addEventListener("contextmenu", swallow);
    wrapper.addEventListener("click", swallow);
    let cancelled = false;
    document.fonts.load(`${FONT_SIZE}px ${MONO}`).finally(() => {
      if (cancelled) return;
      fontReady = true;
      resizeObserver.observe(canvas);
      viewObserver.observe(canvas);
    });
    image.addEventListener("load", tryRender);
    // A photo that fails to load (even before hydration) is hidden, so the
    // wipe shows an empty frame instead of a broken-image icon.
    const fail = () => (image.hidden = true);
    if (image.complete && !image.naturalWidth) fail();
    image.addEventListener("error", fail);
    const stopTheme = onThemeChange(() => {
      color = themeColor("foreground");
      draw();
    });

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      viewObserver.disconnect();
      clearTimeout(holdTimer);
      wrapper.removeEventListener("pointerdown", hold);
      wrapper.removeEventListener("pointerup", release);
      wrapper.removeEventListener("pointercancel", release);
      wrapper.removeEventListener("contextmenu", swallow);
      wrapper.removeEventListener("click", swallow);
      image.removeEventListener("load", tryRender);
      image.removeEventListener("error", fail);
      stopTheme();
      cancelAnimationFrame(raf);
    };
  }, [src]);

  const img = (
    <img
      ref={imageRef}
      src={src}
      alt={alt}
      width={500}
      height={300}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className="absolute inset-0 size-full object-cover object-top"
    />
  );

  return (
    <span
      className={`relative block select-none overflow-hidden [-webkit-touch-callout:none] ${className}`}
    >
      {/* The photo sits under the canvas, never clipped, so lazy loading
          still sees it on screen. */}
      {avifSrc ? (
        <picture>
          <source type="image/avif" srcSet={avifSrc} />
          {img}
        </picture>
      ) : (
        img
      )}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="scan absolute inset-0 size-full bg-background"
      />
    </span>
  );
}
