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

const CELL_W = 7;
const CELL_H = 12;
const FONT_SIZE = 11;
const FPS = 30;
const HEX = "0123456789abcdef";
// Surface texture: one hex digit per 2.5° of latitude and longitude.
const TEX_LAT = 72;
const TEX_LON = 144;
const BLANK = 255;
const BLANK_SHARE = 0.3;
// Digits rewritten per frame. Each flashes, then fades back.
const MUTATIONS = 5;
const SPIN = 0.22; // rad/s
const TILT = 0.42;
const LIGHT = normalize([-0.5, 0.55, 0.67]);
const PIN = { label: "nyc", lat: 40.71, lon: -74.01 };
const PING_EVERY = 2.6; // s
const ORBIT_RADIUS = 1.34;
const ORBIT_INCLINE = 0.42;
const ORBIT_SPEED = 0.45; // rad/s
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

function normalize([x, y, z]: Vec): Vec {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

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

// A globe of hex digits that spins, rewrites itself, and can be dragged.
export function HexGlobe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = reducedMotion();
    const texture = new Uint8Array(TEX_LAT * TEX_LON).map(() =>
      Math.random() < BLANK_SHARE ? BLANK : Math.floor(Math.random() * 16)
    );
    const heat = new Float32Array(TEX_LAT * TEX_LON);
    let ctx: CanvasRenderingContext2D | undefined;
    let size = 0;
    let fg = "";
    let bg = "";
    const intro = !still && !booted;
    // Start behind by the extra turn the boot spin adds, so the globe
    // settles on the same view either way.
    let yaw = 1.2 - (intro ? (BOOT_SPIN - SPIN) / SETTLE : 0);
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
      if (!ctx) return;
      const R = size * 0.34;
      const cx = size / 2;
      const cy = size / 2;
      const cols = Math.floor(size / CELL_W);
      const rows = Math.floor(size / CELL_H);
      const ox = (size - cols * CELL_W) / 2;
      const oy = (size - rows * CELL_H) / 2;
      const project = (v: Vec) => [cx + v[0] * R, cy - v[1] * R] as const;

      // Mark the cells that the 30° graticule passes through.
      const lines = new Uint8Array(cols * rows);
      const mark = (latDeg: number, lonDeg: number) => {
        const v = toView(fromLatLon(latDeg, lonDeg), yaw, tilt);
        if (v[2] <= 0) return;
        const [x, y] = project(v);
        const col = Math.floor((x - ox) / CELL_W);
        const row = Math.floor((y - oy) / CELL_H);
        if (col >= 0 && col < cols && row >= 0 && row < rows)
          lines[row * cols + col] = 1;
      };
      for (let lat = -60; lat <= 60; lat += 30)
        for (let lon = -180; lon < 180; lon += 1) mark(lat, lon);
      for (let lon = -180; lon < 180; lon += 30)
        for (let lat = -75; lat <= 75; lat += 1) mark(lat, lon);

      ctx.clearRect(0, 0, size, size);
      ctx.font = `${FONT_SIZE}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const px = ox + col * CELL_W + CELL_W / 2;
          const py = oy + row * CELL_H + CELL_H / 2;
          const nx = (px - cx) / R;
          const ny = (cy - py) / R;
          const d2 = nx * nx + ny * ny;
          if (d2 >= 1) continue;
          const nz = Math.sqrt(1 - d2);
          // View space back to sphere space.
          const y1 = ny * cosT + nz * sinT;
          const z1 = -ny * sinT + nz * cosT;
          const sx = nx * cosY - z1 * sinY;
          const sz = nx * sinY + z1 * cosY;
          const lat = Math.asin(Math.max(-1, Math.min(1, y1)));
          const lon = Math.atan2(sx, sz);
          const ti =
            Math.min(TEX_LAT - 1, Math.floor((lat / Math.PI + 0.5) * TEX_LAT)) *
              TEX_LON +
            (Math.floor((lon / (2 * Math.PI) + 0.5) * TEX_LON) % TEX_LON);
          const line = lines[row * cols + col] === 1;
          let glyph = texture[ti];
          // While booting, cells appear from the core outward with a flash,
          // show random digits for a moment, then lock to the real one.
          let flash = 0;
          let scramble = false;
          if (boot < 1) {
            const appear = Math.sqrt(d2) * 0.45 + hash(col, row) * 0.2;
            if (boot < appear) continue;
            flash = Math.max(0, 1 - (boot - appear) / 0.12);
            scramble = boot < appear + 0.3;
            if (scramble) glyph = Math.floor(Math.random() * 16);
          }
          if (glyph === BLANK && !line) continue;
          const light = Math.max(
            0,
            nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
          );
          ctx.globalAlpha = Math.min(
            1,
            (0.1 + 0.9 * light) * (line ? 1 : 0.45) * (scramble ? 0.6 : 1) +
              heat[ti] * 0.7 +
              flash * 0.6
          );
          ctx.fillText(glyph === BLANK ? "·" : HEX[glyph], px, py);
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
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 160 * ring; i++) {
        const v = orbit((i / 160) * Math.PI * 2);
        if (hidden(v)) continue;
        const [x, y] = project(v);
        ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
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
        const width = ctx.measureText(PIN.label).width;
        ctx.fillStyle = bg;
        ctx.fillRect(x + 24, y - 21, width + 6, 14);
        ctx.fillStyle = fg;
        ctx.fillText(PIN.label, x + 27, y - 14);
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
      if (!still) {
        for (let i = 0; i < MUTATIONS; i++) {
          const index = Math.floor(Math.random() * texture.length);
          if (texture[index] === BLANK) continue;
          texture[index] = Math.floor(Math.random() * 16);
          heat[index] = 1;
        }
        for (let i = 0; i < heat.length; i++) heat[i] *= 0.93;
      }
      last = time / 1000;
      draw(last);
    };

    const resize = () => {
      size = canvas.getBoundingClientRect().width;
      ctx = fitCanvas(canvas, size, size);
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
