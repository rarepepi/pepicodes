import coastlines from "@/data/land.json";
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

const FPS = 30;
const SPIN = 0.12;
const TILT = 0.32;
const PIN = { label: "nyc", lat: 40.71, lon: -74.01 };
const PING_EVERY = 2.6;
const ORBIT_RADIUS = 1.38;
const ORBIT_INCLINE = 0.41;
const ORBIT_SPEED = 0.45;
const FONT_SIZE = 11;
const CELL_W = 7;
const CELL_H = 11;
const HEX = "0123456789abcdef";
// Drag release: the fling speed is capped, and a pointer that rested this
// long before letting go doesn't fling at all.
const MAX_FLING = 6; // rad/s
const MAX_TILT = 1.1; // rad
const FLING_WINDOW_MS = 80;
// On first load the globe assembles from the core outward while spinning up
// fast, then settles to SPIN.
const BOOT_MS = 1100;
const BOOT_SPIN = 2.4; // rad/s
const SETTLE = 1.5; // 1/s, how quickly speed returns to SPIN

// Only the first globe of a visit assembles itself.
let booted = false;

type Vec = [number, number, number];

// Sphere space (y up, z toward the viewer at yaw 0) to view space.
function toView([x, y, z]: Vec, yaw: number, tilt: number): Vec {
  const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
  const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    x1,
    y * Math.cos(tilt) - z1 * Math.sin(tilt),
    y * Math.sin(tilt) + z1 * Math.cos(tilt),
  ];
}

function fromLatLon(latDeg: number, lonDeg: number): Vec {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return [
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon),
  ];
}

// Natural Earth 1:110m land, sampled along parallels at one degree
// intervals. Each row holds pairs of start/end columns west to east.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
const land = coastlines.map((edges) => {
  const row = new Uint8Array(360);
  for (let i = 0; i < edges.length; i += 2) row.fill(1, edges[i], edges[i + 1]);
  return row;
});

export function HexGlobe({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = reducedMotion();

    let ctx: CanvasRenderingContext2D | undefined;
    let width = 0;
    let height = 0;
    let fg = "";
    let bg = "";
    const intro = !still && !booted;
    // Start behind by the extra turn the boot spin adds, so the globe
    // settles on the same view either way.
    let yaw = 0.96 - (intro ? (BOOT_SPIN - SPIN) / SETTLE : 0);
    let tilt = TILT;
    let velocity = still ? 0 : intro ? BOOT_SPIN : SPIN;
    let last = 0;
    let lastFrame = 0;
    // Boot progress, 0 → 1. The first ping fires as the pin lands.
    let boot = intro ? 0 : 1;
    let bootStart = 0;
    let pingFrom = 0;
    const drag = { active: false, pointer: 0, x: 0, y: 0, time: 0 };

    const draw = (t: number) => {
      if (!ctx || !width || !height) return;
      const R = Math.min(width * 0.355, height * 0.45);
      const cx = width / 2;
      const cy = height / 2;
      const project = (v: Vec) => [cx + v[0] * R, cy - v[1] * R] as const;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px ${MONO}`;
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      // Trace each fixed terminal cell back to its point on the rotating
      // sphere. Land, grid lines, light and shadow all use the same type.
      const cols = Math.floor(R / CELL_W);
      const rows = Math.floor(R / CELL_H);
      for (let row = -rows; row <= rows; row++) {
        for (let col = -cols; col <= cols; col++) {
          const x = col * CELL_W;
          const y = row * CELL_H;
          const nx = x / R;
          const ny = -y / R;
          const d2 = nx * nx + ny * ny;
          if (d2 >= 1) continue;
          const nz = Math.sqrt(1 - d2);
          const z = nz * cosT - ny * sinT;
          const lat =
            (Math.asin(Math.max(-1, Math.min(1, ny * cosT + nz * sinT))) *
              180) /
            Math.PI;
          const lon =
            (Math.atan2(nx * cosY - z * sinY, nx * sinY + z * cosY) * 180) /
            Math.PI;
          const u = (lon + 180) % 360;
          const v = 90 - lat;
          const solid = land[Math.min(179, Math.floor(v))][Math.floor(u)];
          const grid = (u + 1.5) % 30 < 3 || (v + 2) % 30 < 4;
          const seed = hash(Math.floor(u / 3), Math.floor(v / 3));
          const age = boot - 0.5 * Math.sqrt(d2) - hash(col, row) * 0.2;
          if (age < 0) continue;
          const decode = age < 0.25;
          const phase = t * 0.32 + seed * 32;
          const digit = HEX[(Math.floor(seed * 256) + Math.floor(phase)) % 16];
          const light = Math.max(0, -0.55 * nx + 0.48 * ny + 0.68 * nz);
          const value = solid ? 0.95 : grid ? 0.68 : 0.34;
          const flash = Math.max(0, 1 - age * 7);
          const flicker = still ? 0 : Math.max(0, 1 - (phase % 1) * 25);
          ctx.globalAlpha = Math.min(
            1,
            value * (0.26 + 0.84 * light) + flash * 0.65 + flicker * 0.36
          );
          const glyph = decode
            ? HEX[Math.floor(Math.random() * 16)]
            : !solid && !grid && seed < 0.33
              ? "·"
              : digit;
          ctx.fillText(glyph, cx + x, cy + y);
        }
      }
      // Orbit ring and satellite, hidden where they pass behind the globe.
      const orbit = (theta: number): Vec => {
        const x = ORBIT_RADIUS * Math.cos(theta);
        const z = ORBIT_RADIUS * Math.sin(theta);
        const tiltedX = x * Math.cos(ORBIT_INCLINE);
        const tiltedY = x * Math.sin(ORBIT_INCLINE);
        return [
          tiltedX,
          tiltedY * Math.cos(0.3) - z * Math.sin(0.3),
          tiltedY * Math.sin(0.3) + z * Math.cos(0.3),
        ];
      };
      const hidden = (v: Vec) => v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1;
      // The ring draws itself around during the boot.
      const ring = easeOutCubic(Math.min(1, Math.max(0, (boot - 0.25) / 0.6)));
      ctx.globalAlpha = 0.42;
      for (let i = 0; i < 116 * ring; i++) {
        const v = orbit((i / 116) * Math.PI * 2);
        if (hidden(v)) continue;
        const [x, y] = project(v);
        ctx.fillText("·", x, y);
      }
      const satellite = t * ORBIT_SPEED;
      const late = Math.min(1, Math.max(0, (boot - 0.75) / 0.25));
      for (let i = 0; i < 10; i++) {
        const v = orbit(satellite - i * 0.035);
        if (hidden(v)) continue;
        const [x, y] = project(v);
        const s = i === 0 ? 5 : 2;
        ctx.globalAlpha = late * (i === 0 ? 1 : 0.6 - i * 0.05);
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }

      // Location pin with a square ping and a label.
      const pin = toView(fromLatLon(PIN.lat, PIN.lon), yaw, tilt);
      if (pin[2] > 0.05) {
        const [x, y] = project(pin);
        const fade = Math.min(1, pin[2] * 4) * late;
        ctx.globalAlpha = fade;
        ctx.fillRect(x - 3, y - 3, 6, 6);
        if (!still && boot === 1 && t >= pingFrom) {
          const p = ((t - pingFrom) % PING_EVERY) / PING_EVERY;
          const r = 4 + p * 16;
          ctx.globalAlpha = fade * (1 - p) * 0.8;
          ctx.strokeStyle = fg;
          ctx.lineWidth = 1;
          ctx.strokeRect(x - r, y - r, r * 2, r * 2);
        }
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.moveTo(x + 4, y - 4);
        ctx.lineTo(x + 14, y - 14);
        ctx.lineTo(x + 22, y - 14);
        ctx.strokeStyle = fg;
        ctx.stroke();
        ctx.textAlign = "left";
        const labelWidth = ctx.measureText(PIN.label).width;
        ctx.fillStyle = bg;
        ctx.fillRect(x + 22, y - 24, labelWidth + 12, 20);
        ctx.fillStyle = fg;
        ctx.fillText(PIN.label, x + 28, y - 14);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (time: number) => {
      // A few ms of slack so a 60Hz display reliably draws every other frame.
      if (time - lastFrame < 1000 / FPS - 4) return;
      const dt = Math.min(0.1, (time - (lastFrame || time)) / 1000);
      lastFrame = time;
      if (boot < 1) {
        bootStart ||= time;
        booted = true;
        boot = Math.min(1, (time - bootStart) / BOOT_MS);
        if (boot === 1) pingFrom = time / 1000;
      }
      if (!drag.active) {
        yaw += velocity * dt;
        if (!still) {
          velocity += (SPIN - velocity) * Math.min(1, dt * SETTLE);
          // Let go of a tilted globe and it eases back upright.
          tilt += (TILT - tilt) * Math.min(1, dt * SETTLE);
        }
      }
      last = time / 1000;
      draw(last);
    };

    const resize = () => {
      ({ width, height } = canvas.getBoundingClientRect());
      ctx = fitCanvas(canvas, width, height);
      fg = themeColor("foreground");
      bg = themeColor("background");
      draw(last);
    };

    const onDown = (event: PointerEvent) => {
      // One finger drives the drag. A second one landing mid-drag would
      // otherwise jump the globe to wherever it touched.
      if (drag.active) return;
      // Grabbing the globe stops it.
      drag.active = true;
      drag.pointer = event.pointerId;
      velocity = 0;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.time = event.timeStamp;
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.pointer) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      const dt = Math.max(1, event.timeStamp - drag.time) / 1000;
      yaw += dx * 0.009;
      // Tilting stiffens toward the poles instead of stopping dead there.
      // Squared, so the middle of the range still moves freely.
      const room =
        Math.sign(dy) === Math.sign(tilt) ? 1 - (tilt / MAX_TILT) ** 2 : 1;
      tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt + dy * 0.006 * room));
      // Average over recent moves so one jittery event can't set the fling.
      const instant = (dx * 0.009) / dt;
      velocity += (instant - velocity) * 0.5;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.time = event.timeStamp;
      draw(last);
    };
    const onUp = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.pointer) return;
      drag.active = false;
      velocity = Math.max(-MAX_FLING, Math.min(MAX_FLING, velocity));
      if (still || event.timeStamp - drag.time > FLING_WINDOW_MS) velocity = 0;
    };

    const observer = new ResizeObserver(resize);
    let stop = () => {};
    let cancelled = false;
    document.fonts.load(`${FONT_SIZE}px ${MONO}`).finally(() => {
      if (cancelled) return;
      observer.observe(canvas);
      // With reduced motion the globe holds still and only redraws on drag.
      if (!still) stop = animateWhileVisible(canvas, frame);
    });
    const stopTheme = onThemeChange(() => {
      fg = themeColor("foreground");
      bg = themeColor("background");
      draw(last);
    });
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      cancelled = true;
      observer.disconnect();
      stop();
      stopTheme();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`cursor-grab touch-pan-y active:cursor-grabbing ${className}`}
    />
  );
}
