import { MONO, hash } from "@/lib/ascii";
import { coverMotion } from "@/lib/cover-motion";
import { useEffect, useRef } from "react";

const decoded = new Set<string>();
const DECODE_MS = 700;
const TICKS_PER_SECOND = 12;

// The transparent canvas follows the WebP's 60 × 21 character grid. A fixed
// resolution keeps glyphs aligned even while the responsive card changes size.
const CELL_W = 10;
const CELL_H = 16;

interface Props {
  src: string;
  alt: string;
  priority: boolean;
  avifSrc: string | undefined;
}

export function ProjectCover({ src, alt, priority, avifSrc }: Props) {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const scene = coverMotion(src);
    if (!scene) return;
    const image = imageRef.current!;
    const canvas = canvasRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let raf = 0;

    const sync = () => {
      if (!visible || reduce.matches || !image.naturalWidth) {
        cancelAnimationFrame(raf);
        raf = 0;
        // Release the backing store when a card scrolls away.
        canvas.width = 0;
        return;
      }
      if (raf) return;

      canvas.width = 60 * CELL_W;
      canvas.height = 21 * CELL_H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = "650 16px " + MONO;
      ctx.textBaseline = "middle";

      const draw = (x: number, y: number, text: string, brightness: number) => {
        const left = x * CELL_W;
        const top = y * CELL_H;
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#0b0b0b";
        ctx.fillRect(left, top, text.length * CELL_W, CELL_H);
        ctx.globalAlpha = brightness;
        ctx.fillStyle = "#fff";
        ctx.fillText(text, left, top + 9);
      };

      // Briefly replace one moving band of cells. The rest of the image,
      // including every settled character, is always the actual artwork.
      const intro = !decoded.has(src);
      const delay = intro ? (decoded.size % 3) * 65 : 0;
      decoded.add(src);
      const start = performance.now() + delay;
      let lastTick = -1;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const elapsed = now - start;
        if (elapsed < 0) return;
        const age = elapsed - (intro ? DECODE_MS : 0);
        const decoding = age < 0;
        const tick = decoding
          ? Math.floor((elapsed * 30) / 1000)
          : Math.floor((age * TICKS_PER_SECOND) / 1000);
        if (tick === lastTick) return;
        lastTick = tick;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (decoding) {
          const front = (elapsed / DECODE_MS) * 82;
          for (let y = 0; y < 21; y++) {
            const end = Math.floor(front - y * 0.5);
            for (let x = Math.max(0, end - 12); x < Math.min(60, end); x++) {
              const seed = hash(x, y);
              if (seed * 13 < end - x) continue;
              const digit = Math.floor(hash(x + tick, y) * 16).toString(16);
              draw(x, y, digit, seed * 0.6);
            }
          }
        } else {
          scene(tick, draw);
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.2;
        sync();
      },
      { threshold: 0.2 }
    );
    observer.observe(image);
    image.addEventListener("load", sync);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      canvas.width = 0;
      observer.disconnect();
      image.removeEventListener("load", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [src]);

  return (
    <span className="relative block">
      <picture>
        {avifSrc && <source type="image/avif" srcSet={avifSrc} />}
        <img
          ref={imageRef}
          alt={alt}
          src={src}
          loading={priority ? "eager" : "lazy"}
          className="aspect-video w-full object-cover object-top grayscale transition-[filter] duration-150 group-hover:grayscale-0 group-focus-within:grayscale-0 group-active:grayscale-0"
        />
      </picture>
      <canvas
        ref={canvasRef}
        aria-hidden
        width={0}
        height={0}
        className="pointer-events-none absolute inset-0 size-full"
      />
    </span>
  );
}
