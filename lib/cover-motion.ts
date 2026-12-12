import { hash } from "./ascii";
import type { DATA } from "@/data/resume";

// Coordinates are character cells in the original 60 × 21 cover illustrations.
// One tick = 1/12 second. Only moving details go on the transparent layer.
type Glyph = (x: number, y: number, text: string, brightness: number) => void;
type Motion = (tick: number, draw: Glyph) => void;
type Cover = (typeof DATA.projects)[number]["cover"];

const hex = "0123456789abcdef";

function glint(draw: Glyph, tick: number, x: number, y: number) {
  const phase = tick % 36;
  if (phase < 9)
    draw(x, y, phase === 4 ? "*" : "+", 1 - Math.abs(4 - phase) / 5);
}

// The chart is drawn in columns 16–38 of the terminal screen.
const chart = [
  9, 8, 7, 7, 8, 7, 6, 5, 5, 6, 7, 8, 9, 9, 8, 7, 6, 6, 7, 7, 6, 5, 4,
];

const scenes: Record<Cover, Motion> = {
  "/covers/grokbots.webp"(t, draw) {
    const blink = (t + 31) % 53;
    if (blink < 3) {
      for (const x of [24, 33]) {
        draw(x, 8, "   ", 1);
        draw(x, 10, "   ", 1);
        if (blink === 1) draw(x, 9, "---", 1);
      }
    }
    draw(
      34,
      18,
      ["# . .", ". # .", ". . #", ". # ."][Math.floor(t / 4) % 4],
      1
    );
    glint(draw, t, 7, 4);
    glint(draw, t + 16, 52, 6);
  },
  "/covers/mafia.webp"(t, draw) {
    // Rain on either side of the hat, with the occasional lit window.
    for (let i = 0; i < 16; i++) {
      const y = (t + i * 7) % 23;
      const x = (i * 19 + 60 - Math.floor(y / 2)) % 60;
      if (y < 3 || x < 14 || x > 45) draw(x, y, "/", 0.2 + hash(i, y) * 0.27);
    }
    glint(draw, t, 12, 7);
    glint(draw, t + 20, 49, 6);
  },
  "/covers/polymarket.webp"(t, draw) {
    const x = t % 36;
    for (let i = 0; i < 3; i++) {
      const col = x - i;
      if (col >= 0 && col < chart.length)
        draw(16 + col, chart[col], "@o."[i], 1 - i * 0.2);
    }
    if (x >= chart.length && x < 30) draw(38, 4, "+", 0.9);
    const bars = 1 + (Math.floor(t / 4) % 5);
    draw(16, 12, "# ".repeat(bars).padEnd(10, ". ").trimEnd(), 0.92);
  },
  "/covers/modality.webp"(t, draw) {
    const step = t % 26;
    for (const side of [-1, 1]) {
      if (step < 13) draw(30 + side * step, 9 + Math.floor(step / 3), "+", 1);
      else draw(30 + side * (26 - step), 19, ".", 0.75);
    }
    draw(30, 10 + (t % 10), "|", 0.85);
  },
  "/covers/solana-vanity.webp"(t, draw) {
    for (const x of [3, 9, 31, 39, 54, 58]) {
      const y = (t + x * 7) % 27;
      if (y < 4 || y > 15 || x < 7 || x > 53) {
        draw(x, y, hex[(x + t) % 16], 0.68);
        draw(x, y - 1, hex[(x + t - 1) % 16], 0.32);
      }
    }
  },
  "/covers/daos.webp"(t, draw) {
    for (let i = 0; i < 3; i++) {
      const rise = ((t + 8 * i) % 24) / 3;
      draw(
        7 - Math.floor(rise / 2),
        9 - Math.floor(rise),
        rise > 4 ? "o" : ".",
        0.7
      );
    }
    draw(9, 9, "|/-\\"[t % 4], 0.9);
    const swim = Math.floor(t / 4) % 20;
    draw(42, 10, ":.:", 0.3);
    if (swim < 10) draw(42 + swim, 10, "><>", 0.8);
    else draw(61 - swim, 10, "<><", 0.8);
  },
  "/covers/arbx.webp"(t, draw) {
    draw(24 - (t % 31), 2, "---", 0.72);
    draw(57 - ((t + 11) % 22), 17, "--", 0.68);
    glint(draw, t, 15, 4);
    glint(draw, t + 18, 47, 13);
  },
  "/covers/journal.webp"(t, draw) {
    const x = t % 40;
    if (x < 16) draw(11 + x, 10, "_", 0.9);
    else if (x < 32) draw(10 + x - 16, 11, "_", 0.9);
    glint(draw, t, 7, 4);
    glint(draw, t + 11, 52, 8);
  },
  "/covers/summify.webp"(t, draw) {
    const dots = Math.floor(t / 5) % 4;
    draw(22, 12, " # ".repeat(dots), 0.86);
    glint(draw, t, 39, 3);
  },
  "/covers/genarts.webp"(t, draw) {
    const x = (Math.floor(t / 2) + 12) % 54;
    const y = Math.floor(9 + Math.cos(x * 0.116) * 2 - (x - 26) * 0.2);
    draw(x + 3, y, "+", 0.95);
    glint(draw, t + 9, 7, 4);
    glint(draw, t, 47, 3);
  },
  "/covers/art-gobblers.webp"(t, draw) {
    if ((t + 12) % 44 < 2) {
      for (const x of [22, 35]) {
        draw(x, 4, "   ", 1);
        draw(x, 5, "---", 1);
      }
    }
    draw(23 + (Math.floor(t / 2) % 13), 11, ">>", 0.8);
  },
  "/covers/biorxiv.webp"(t, draw) {
    for (let i = 0; i < 3; i++) {
      const x = (t % 60) - i;
      const y = 10 - (x - 30) * 0.23;
      const offset = 4 * Math.sin(x * 0.202);
      draw(x, Math.round(y + offset), "@o."[i], 1 - i * 0.2);
      draw(x, Math.round(y - offset), "+:."[i], 1 - i * 0.2);
    }
  },
  "/covers/blockery.webp"(t, draw) {
    for (let i = 0; i < 3; i++) {
      const x = (t % 57) - i;
      const y = Math.round(18 - 0.271 * x + 1.6 * Math.sin(x * 0.37 + 1.1));
      draw(x, y, "@o."[i], 1 - i * 0.2);
    }
    glint(draw, t + 20, 57, 1);
  },
  "/covers/language.webp"(t, draw) {
    const step = Math.floor(t / 2) % 12;
    if (step < 6) draw(33 + step, 6, ">", 1);
    else draw(30 - step, 14, "<", 1);
  },
  "/covers/wutfloor.webp"(t, draw) {
    const stair = Math.floor(t / 3) % 13;
    if (stair < 9) draw(6 + 4 * stair, 17 - stair, "---", 1);
    else draw(39, 16 - stair, "###", 0.95);
    glint(draw, t, 53, 8);
  },
  "/covers/colors-on-chain.webp"(t, draw) {
    const x = t % 60;
    if (x < 23) draw(x, 10, "+", 1);
    else
      for (let k = -2; k <= 2; k++) {
        draw(x, Math.round(10 + (x - 22) * k * 0.12), "*", 0.95);
      }
  },
  "/covers/alfred.webp"(t, draw) {
    glint(draw, t, 38, 6);
    glint(draw, t + 16, 22, 4);
    draw(4 + (Math.floor(t / 2) % 18), 11, "==", 0.95);
  },
};

export function coverMotion(src: string): Motion | undefined {
  return scenes[src as Cover];
}
