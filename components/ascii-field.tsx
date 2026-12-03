import {
  MONO,
  animateWhileVisible,
  easeOutCubic,
  fitCanvas,
  hash,
  onThemeChange,
  reducedMotion,
  themeColor,
} from "@/lib/ascii";
import { useEffect, useRef } from "react";

const CELL_W = 10;
const CELL_H = 18;
const FONT_SIZE = 11;
const RAMP = " .·:-=+*";
const FPS = 30;
// Cells within this many pixels of the pointer light up. The glow trails the
// pointer, easing toward it at this rate (per second).
const POINTER_RADIUS = 150;
const FOLLOW = 12;
// On first load a bright band sweeps the field in from the top left.
const SWEEP_MS = 1300;
const SWEEP_BAND = 260; // px

// Only the first hero of a visit sweeps in.
let swept = false;

// Smooth 2D value noise in [0, 1].
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) * (x - xi) * (3 - 2 * (x - xi));
  const v = (y - yi) * (y - yi) * (3 - 2 * (y - yi));
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// A slowly drifting field of dim characters that brightens around the pointer.
export function AsciiField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = reducedMotion();
    let ctx: CanvasRenderingContext2D;
    let width = 0;
    let height = 0;
    let color = "";
    let last = -Infinity;
    let sweep = !still && !swept ? 0 : 1;
    let sweepStart = 0;
    const pointer = { x: 0, y: 0, inside: false };
    const glow = { x: 0, y: 0, strength: 0 };

    const draw = (time: number) => {
      const t = time / 1000;
      // How far along x + y the sweep has reached.
      const front =
        sweep < 1
          ? easeOutCubic(sweep) * (width + height + SWEEP_BAND)
          : Infinity;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.font = `${FONT_SIZE}px ${MONO}`;
      ctx.textBaseline = "top";
      const cols = Math.ceil(width / CELL_W);
      const rows = Math.ceil(height / CELL_H);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * CELL_W;
          const y = row * CELL_H;
          if (x + y >= front) continue;
          const band = Math.max(0, 1 - (front - x - y) / SWEEP_BAND);
          let value =
            noise(col * 0.07 + t * 0.05, row * 0.13 - t * 0.03) * 0.7 +
            noise(col * 0.23 - t * 0.08, row * 0.37 + t * 0.06) * 0.3;
          value = (value - 0.5) / 0.5;
          const d = Math.hypot(x - glow.x, y - glow.y);
          const boost = Math.max(
            band,
            Math.max(0, 1 - d / POINTER_RADIUS) * glow.strength
          );
          value += boost * 0.6;
          if (value <= 0) continue;
          value = Math.min(value, 1);
          ctx.globalAlpha = 0.07 + value * 0.22 + boost * 0.35;
          ctx.fillText(RAMP[Math.ceil(value * (RAMP.length - 1))], x, y);
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      ctx = fitCanvas(canvas, width, height);
      color = themeColor("foreground");
      draw(last > 0 ? last : 0);
    };

    const frame = (time: number) => {
      // Full frame rate while sweeping, so the band moves smoothly. After that,
      // a few ms of slack so a 60Hz display reliably draws every other frame.
      if (sweep === 1 && time - last < 1000 / FPS - 4) return;
      const dt = Math.min(0.1, (time - (last > 0 ? last : time)) / 1000);
      last = time;
      if (sweep < 1) {
        sweepStart ||= time;
        swept = true;
        sweep = Math.min(1, (time - sweepStart) / SWEEP_MS);
      }
      const follow = 1 - Math.exp(-dt * FOLLOW);
      glow.x += (pointer.x - glow.x) * follow;
      glow.y += (pointer.y - glow.y) * follow;
      glow.strength += ((pointer.inside ? 1 : 0) - glow.strength) * follow;
      draw(time);
    };

    // Mouse only: on touch the glow would stick wherever a scroll began.
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      // Coming back after a while, the glow starts where the pointer is.
      if (glow.strength < 0.01) {
        glow.x = pointer.x;
        glow.y = pointer.y;
      }
      pointer.inside = true;
    };
    const onLeave = (event: PointerEvent) => {
      if (!event.relatedTarget) pointer.inside = false;
    };

    const observer = new ResizeObserver(resize);
    let stop = () => {};
    let cancelled = false;
    document.fonts.load(`${FONT_SIZE}px ${MONO}`).finally(() => {
      if (cancelled) return;
      observer.observe(canvas);
      if (still) return;
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerout", onLeave);
      stop = animateWhileVisible(canvas, frame);
    });
    const stopTheme = onThemeChange(() => {
      if (!width) return;
      color = themeColor("foreground");
      draw(last > 0 ? last : 0);
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      stop();
      stopTheme();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerout", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
