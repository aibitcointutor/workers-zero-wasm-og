/**
 * workers-zero-wasm-og
 * Zero-WASM, zero-font-file, zero-dependency 1200x630 True-PNG Open Graph Card Engine
 * for Cloudflare Workers, Deno, Bun, and Node 22+.
 *
 * Uses Signed Distance Field (SDF) anti-aliased geometry, proportional geometric sans vector glyphs,
 * bilinear grayscale alpha-mask logo stamping, and Web-standard CompressionStream('deflate').
 *
 * Built by AI Bitcoin Tutor (https://aibitcointutor.com) · MIT License
 */

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface OgThemePalette {
  bgTop: RgbColor;
  bgBottom: RgbColor;
  glowPrimary: RgbColor;
  glowSecondary: RgbColor;
  panelFill: RgbColor;
  accent: RgbColor;
  accentSoft: RgbColor;
  textPrimary: RgbColor;
  textMuted: RgbColor;
  borderTint: RgbColor;
  positive: RgbColor;
  negative: RgbColor;
}

export const OG_THEMES = {
  obsidian_amber: {
    bgTop: { r: 17, g: 21, b: 33 },
    bgBottom: { r: 7, g: 8, b: 13 },
    glowPrimary: { r: 247, g: 147, b: 26 },
    glowSecondary: { r: 251, g: 191, b: 36 },
    panelFill: { r: 16, g: 20, b: 31 },
    accent: { r: 247, g: 147, b: 26 },
    accentSoft: { r: 253, g: 230, b: 138 },
    textPrimary: { r: 255, g: 253, b: 248 },
    textMuted: { r: 178, g: 170, b: 158 },
    borderTint: { r: 255, g: 253, b: 248 },
    positive: { r: 52, g: 211, b: 153 },
    negative: { r: 248, g: 113, b: 113 },
  },
  midnight_emerald: {
    bgTop: { r: 11, g: 24, b: 25 },
    bgBottom: { r: 6, g: 10, b: 13 },
    glowPrimary: { r: 52, g: 211, b: 153 },
    glowSecondary: { r: 16, g: 185, b: 129 },
    panelFill: { r: 13, g: 25, b: 27 },
    accent: { r: 52, g: 211, b: 153 },
    accentSoft: { r: 167, g: 243, b: 208 },
    textPrimary: { r: 248, g: 253, b: 250 },
    textMuted: { r: 162, g: 184, b: 176 },
    borderTint: { r: 240, g: 253, b: 248 },
    positive: { r: 52, g: 211, b: 153 },
    negative: { r: 248, g: 113, b: 113 },
  },
  cotton_paper: {
    bgTop: { r: 251, g: 247, b: 238 },
    bgBottom: { r: 239, g: 230, b: 214 },
    glowPrimary: { r: 247, g: 147, b: 26 },
    glowSecondary: { r: 217, g: 119, b: 6 },
    panelFill: { r: 255, g: 254, b: 251 },
    accent: { r: 194, g: 94, b: 0 },
    accentSoft: { r: 146, g: 64, b: 14 },
    textPrimary: { r: 12, g: 13, b: 18 },
    textMuted: { r: 97, g: 86, b: 71 },
    borderTint: { r: 60, g: 48, b: 32 },
    positive: { r: 5, g: 150, b: 105 },
    negative: { r: 220, g: 38, b: 38 },
  },
} as const satisfies Record<string, OgThemePalette>;

export type OgThemeId = keyof typeof OG_THEMES;

export class OgCanvas {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;

  constructor(width = OG_WIDTH, height = OG_HEIGHT) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  blendPixel(x: number, y: number, color: RgbColor, alpha: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height || alpha <= 0) return;
    const a = alpha >= 1 ? 1 : alpha;
    const idx = (y * this.width + x) * 4;
    const inv = 1 - a;
    this.data[idx] = Math.round(color.r * a + this.data[idx] * inv);
    this.data[idx + 1] = Math.round(color.g * a + this.data[idx + 1] * inv);
    this.data[idx + 2] = Math.round(color.b * a + this.data[idx + 2] * inv);
    this.data[idx + 3] = 255;
  }

  fillRadialBackdrop(theme: OgThemePalette): void {
    const w = this.width;
    const h = this.height;
    const glowX = w * 0.84;
    const glowY = h * 0.14;
    const glowR = 540;
    const glow2X = w * 0.14;
    const glow2Y = h * 0.92;
    const glow2R = 460;
    const isLight = theme.bgTop.r > 180;

    for (let y = 0; y < h; y++) {
      const ty = y / Math.max(1, h - 1);
      const baseR = theme.bgTop.r + (theme.bgBottom.r - theme.bgTop.r) * ty;
      const baseG = theme.bgTop.g + (theme.bgBottom.g - theme.bgTop.g) * ty;
      const baseB = theme.bgTop.b + (theme.bgBottom.b - theme.bgTop.b) * ty;
      const rowOffset = y * w * 4;

      for (let x = 0; x < w; x++) {
        const d1 = Math.hypot(x - glowX, y - glowY) / glowR;
        const g1 = d1 < 1 ? (1 - d1) * (1 - d1) * (isLight ? 0.08 : 0.18) : 0;
        const d2 = Math.hypot(x - glow2X, y - glow2Y) / glow2R;
        const g2 = d2 < 1 ? (1 - d2) * (1 - d2) * (isLight ? 0.05 : 0.08) : 0;

        const r = Math.max(0, Math.min(255, Math.round(baseR + (theme.glowPrimary.r - (isLight ? 255 : 0)) * g1 + (theme.glowSecondary.r - (isLight ? 255 : 0)) * g2)));
        const g = Math.max(0, Math.min(255, Math.round(baseG + (theme.glowPrimary.g - (isLight ? 255 : 0)) * g1 + (theme.glowSecondary.g - (isLight ? 255 : 0)) * g2)));
        const b = Math.max(0, Math.min(255, Math.round(baseB + (theme.glowPrimary.b - (isLight ? 255 : 0)) * g1 + (theme.glowSecondary.b - (isLight ? 255 : 0)) * g2)));

        const idx = rowOffset + x * 4;
        this.data[idx] = r;
        this.data[idx + 1] = g;
        this.data[idx + 2] = b;
        this.data[idx + 3] = 255;
      }
    }
  }

  fillRoundedRect(x: number, y: number, w: number, h: number, radius: number, color: RgbColor, alpha = 1): void {
    const r = Math.min(radius, w / 2, h / 2);
    const x0 = Math.max(0, Math.floor(x - 1));
    const y0 = Math.max(0, Math.floor(y - 1));
    const x1 = Math.min(this.width - 1, Math.ceil(x + w + 1));
    const y1 = Math.min(this.height - 1, Math.ceil(y + h + 1));
    const cx = x + w / 2;
    const cy = y + h / 2;
    const hx = w / 2 - r;
    const hy = h / 2 - r;

    for (let py = y0; py <= y1; py++) {
      const qy = Math.abs(py + 0.5 - cy) - hy;
      for (let px = x0; px <= x1; px++) {
        const qx = Math.abs(px + 0.5 - cx) - hx;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
        if (dist <= 0.5) {
          const cov = dist <= -0.5 ? 1 : 0.5 - dist;
          this.blendPixel(px, py, color, alpha * cov);
        }
      }
    }
  }

  strokeRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
    thickness: number,
    color: RgbColor,
    alpha = 1,
  ): void {
    const r = Math.min(radius, w / 2, h / 2);
    const halfT = thickness / 2;
    const x0 = Math.max(0, Math.floor(x - halfT - 1));
    const y0 = Math.max(0, Math.floor(y - halfT - 1));
    const x1 = Math.min(this.width - 1, Math.ceil(x + w + halfT + 1));
    const y1 = Math.min(this.height - 1, Math.ceil(y + h + halfT + 1));
    const cx = x + w / 2;
    const cy = y + h / 2;
    const hx = w / 2 - r;
    const hy = h / 2 - r;

    for (let py = y0; py <= y1; py++) {
      const qy = Math.abs(py + 0.5 - cy) - hy;
      for (let px = x0; px <= x1; px++) {
        const qx = Math.abs(px + 0.5 - cx) - hx;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const sdf = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
        const dist = Math.abs(sdf) - halfT;
        if (dist <= 0.5) {
          const cov = dist <= -0.5 ? 1 : 0.5 - dist;
          this.blendPixel(px, py, color, alpha * cov);
        }
      }
    }
  }

  fillCircle(cx: number, cy: number, radius: number, color: RgbColor, alpha = 1): void {
    const x0 = Math.max(0, Math.floor(cx - radius - 1));
    const y0 = Math.max(0, Math.floor(cy - radius - 1));
    const x1 = Math.min(this.width - 1, Math.ceil(cx + radius + 1));
    const y1 = Math.min(this.height - 1, Math.ceil(cy + radius + 1));
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - cx;
        const dist = Math.hypot(dx, dy) - radius;
        if (dist <= 0.5) {
          const cov = dist <= -0.5 ? 1 : 0.5 - dist;
          this.blendPixel(px, py, color, alpha * cov);
        }
      }
    }
  }

  /**
   * Bilinearly stamps a square 8-bit grayscale alpha mask (`maskSize × maskSize`) onto a circular
   * badge or canvas region — ideal for rendering custom SVG/PNG brand marks with zero WASM.
   */
  stampCircularAlphaMask(params: {
    cx: number;
    cy: number;
    radius: number;
    discColor: RgbColor;
    glyphColor: RgbColor;
    mask: Uint8Array;
    maskSize: number;
  }): void {
    const { cx, cy, radius, discColor, glyphColor, mask, maskSize } = params;
    this.fillCircle(cx, cy, radius, discColor, 1);

    const centerMask = (maskSize - 1) / 2;
    const halfMaskRadius = centerMask * 0.985;
    const x0 = Math.max(0, Math.floor(cx - radius));
    const y0 = Math.max(0, Math.floor(cy - radius));
    const x1 = Math.min(this.width - 1, Math.ceil(cx + radius));
    const y1 = Math.min(this.height - 1, Math.ceil(cy + radius));

    for (let py = y0; py <= y1; py++) {
      const ny = (py + 0.5 - cy) / radius;
      if (ny < -1 || ny > 1) continue;
      const my = centerMask + ny * halfMaskRadius;
      const iy = Math.floor(my);
      const fy = my - iy;
      if (iy < 0 || iy >= maskSize - 1) continue;

      for (let px = x0; px <= x1; px++) {
        const nx = (px + 0.5 - cx) / radius;
        if (nx * nx + ny * ny > 0.96) continue;
        const mx = centerMask + nx * halfMaskRadius;
        const ix = Math.floor(mx);
        const fx = mx - ix;
        if (ix < 0 || ix >= maskSize - 1) continue;

        const row0 = iy * maskSize;
        const row1 = (iy + 1) * maskSize;
        const top = mask[row0 + ix] + (mask[row0 + ix + 1] - mask[row0 + ix]) * fx;
        const bot = mask[row1 + ix] + (mask[row1 + ix + 1] - mask[row1 + ix]) * fx;
        const alpha = (top + (bot - top) * fy) / 255;
        if (alpha > 0.004) {
          this.blendPixel(px, py, glyphColor, alpha);
        }
      }
    }
  }

  drawCapsule(ax: number, ay: number, bx: number, by: number, radius: number, color: RgbColor, alpha = 1): void {
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - radius - 1));
    const maxX = Math.min(this.width - 1, Math.ceil(Math.max(ax, bx) + radius + 1));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - radius - 1));
    const maxY = Math.min(this.height - 1, Math.ceil(Math.max(ay, by) + radius + 1));
    const vx = bx - ax;
    const vy = by - ay;
    const lenSq = vx * vx + vy * vy;

    for (let py = minY; py <= maxY; py++) {
      const wy = py + 0.5 - ay;
      for (let px = minX; px <= maxX; px++) {
        const wx = px + 0.5 - ax;
        let t = 0;
        if (lenSq > 0.0001) {
          t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
        }
        const dist = Math.hypot(wx - vx * t, wy - vy * t) - radius;
        if (dist <= 0.5) {
          const cov = dist <= -0.5 ? 1 : 0.5 - dist;
          this.blendPixel(px, py, color, alpha * cov);
        }
      }
    }
  }

  drawFullRing(cx: number, cy: number, radius: number, thickness: number, color: RgbColor, alpha = 1): void {
    const halfT = thickness / 2;
    const outer = radius + halfT + 1;
    const x0 = Math.max(0, Math.floor(cx - outer));
    const y0 = Math.max(0, Math.floor(cy - outer));
    const x1 = Math.min(this.width - 1, Math.ceil(cx + outer));
    const y1 = Math.min(this.height - 1, Math.ceil(cy + outer));
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - cy;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - cx;
        const dist = Math.abs(Math.hypot(dx, dy) - radius) - halfT;
        if (dist <= 0.5) {
          const cov = dist <= -0.5 ? 1 : 0.5 - dist;
          this.blendPixel(px, py, color, alpha * cov);
        }
      }
    }
  }

  drawArcRing(cx: number, cy: number, radius: number, thickness: number, fraction: number, color: RgbColor, alpha = 1): void {
    const clamped = Math.max(0, Math.min(1, fraction));
    const steps = Math.max(24, Math.round(96 * clamped));
    const startAngle = -Math.PI / 2;
    const totalAngle = Math.PI * 2 * clamped;
    const r = thickness / 2;
    let prevX = cx + Math.cos(startAngle) * radius;
    let prevY = cy + Math.sin(startAngle) * radius;
    for (let i = 1; i <= steps; i++) {
      const ang = startAngle + (totalAngle * i) / steps;
      const nx = cx + Math.cos(ang) * radius;
      const ny = cy + Math.sin(ang) * radius;
      this.drawCapsule(prevX, prevY, nx, ny, r, color, alpha);
      prevX = nx;
      prevY = ny;
    }
  }

  drawHorizontalGlowBar(y: number, xStart: number, xEnd: number, thickness: number, color: RgbColor): void {
    const mid = (xStart + xEnd) / 2;
    const halfSpan = (xEnd - xStart) / 2;
    for (let py = Math.floor(y); py < Math.ceil(y + thickness); py++) {
      for (let px = Math.floor(xStart); px <= Math.ceil(xEnd); px++) {
        const edgeFade = 1 - Math.abs(px - mid) / Math.max(1, halfSpan);
        const alpha = Math.max(0, edgeFade * edgeFade * 0.92);
        this.blendPixel(px, py, color, alpha);
      }
    }
  }
}

interface GlyphDef {
  w: number;
  strokes: ReadonlyArray<ReadonlyArray<[number, number]>>;
}

function makeArcPoints(cx: number, cy: number, rx: number, ry: number, startDeg: number, endDeg: number, steps = 8): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((startDeg + ((endDeg - startDeg) * i) / steps) * Math.PI) / 180;
    pts.push([cx + Math.cos(rad) * rx, cy + Math.sin(rad) * ry]);
  }
  return pts;
}

const GLYPHS: Record<string, GlyphDef> = {
  ' ': { w: 4.5, strokes: [] },
  A: { w: 9.2, strokes: [[[0.6, 12], [4.6, 0.4], [8.6, 12]], [[2.0, 8.2], [7.2, 8.2]]] },
  B: { w: 8.8, strokes: [[[1, 12], [1, 0.6], [5.4, 0.6], ...makeArcPoints(5.4, 3.4, 2.6, 2.8, -90, 90, 6), [1, 6.2]], [[5.6, 6.2], ...makeArcPoints(5.6, 9.1, 2.8, 2.9, -90, 90, 6), [1, 12]]] },
  C: { w: 8.8, strokes: [makeArcPoints(4.8, 6.3, 4.0, 5.8, -42, -318, 12)] },
  D: { w: 9.0, strokes: [[[1, 12], [1, 0.6], [4.4, 0.6], ...makeArcPoints(4.4, 6.3, 4.0, 5.7, -90, 90, 10), [1, 12]]] },
  E: { w: 8.0, strokes: [[[7.2, 0.6], [1, 0.6], [1, 12], [7.4, 12]], [[1, 6.1], [6.4, 6.1]]] },
  F: { w: 7.6, strokes: [[[7.0, 0.6], [1, 0.6], [1, 12]], [[1, 6.2], [6.0, 6.2]]] },
  G: { w: 9.2, strokes: [[...makeArcPoints(4.9, 6.3, 4.1, 5.8, -40, -355, 14), [8.8, 6.8], [5.2, 6.8]]] },
  H: { w: 8.8, strokes: [[[1, 0.6], [1, 12]], [[7.8, 0.6], [7.8, 12]], [[1, 6.1], [7.8, 6.1]]] },
  I: { w: 3.4, strokes: [[[1.7, 0.6], [1.7, 12]]] },
  J: { w: 7.2, strokes: [[[5.8, 0.6], [5.8, 8.8], ...makeArcPoints(3.3, 8.8, 2.5, 3.2, 0, 165, 8)]] },
  K: { w: 8.6, strokes: [[[1, 0.6], [1, 12]], [[7.8, 0.6], [1.2, 7.2]], [[3.3, 5.2], [8.0, 12]]] },
  L: { w: 7.4, strokes: [[[1, 0.6], [1, 12], [6.8, 12]]] },
  M: { w: 10.6, strokes: [[[1, 12], [1, 0.6], [5.3, 8.4], [9.6, 0.6], [9.6, 12]]] },
  N: { w: 8.8, strokes: [[[1, 12], [1, 0.6], [7.8, 12], [7.8, 0.6]]] },
  O: { w: 9.4, strokes: [makeArcPoints(4.7, 6.3, 4.1, 5.8, 0, 360, 16)] },
  P: { w: 8.4, strokes: [[[1, 12], [1, 0.6], [5.2, 0.6], ...makeArcPoints(5.2, 3.7, 2.8, 3.1, -90, 90, 8), [1, 6.8]]] },
  Q: { w: 9.6, strokes: [makeArcPoints(4.7, 6.3, 4.1, 5.8, 0, 360, 16), [[5.6, 9.2], [8.8, 12.6]]] },
  R: { w: 8.6, strokes: [[[1, 12], [1, 0.6], [5.2, 0.6], ...makeArcPoints(5.2, 3.6, 2.7, 3.0, -90, 90, 8), [1, 6.6]], [[5.0, 6.6], [8.0, 12]]] },
  S: { w: 8.2, strokes: [[...makeArcPoints(4.2, 3.4, 3.2, 2.8, -28, -265, 9), ...makeArcPoints(4.1, 9.1, 3.3, 2.9, -90, 155, 9)]] },
  T: { w: 8.2, strokes: [[[0.5, 0.6], [7.7, 0.6]], [[4.1, 0.6], [4.1, 12]]] },
  U: { w: 8.8, strokes: [[[1, 0.6], [1, 8.2], ...makeArcPoints(4.4, 8.2, 3.4, 3.8, 180, 0, 10), [7.8, 0.6]]] },
  V: { w: 8.8, strokes: [[[0.7, 0.6], [4.4, 12], [8.1, 0.6]]] },
  W: { w: 11.4, strokes: [[[0.6, 0.6], [3.0, 12], [5.7, 3.2], [8.4, 12], [10.8, 0.6]]] },
  X: { w: 8.6, strokes: [[[0.8, 0.6], [7.8, 12]], [[7.8, 0.6], [0.8, 12]]] },
  Y: { w: 8.4, strokes: [[[0.7, 0.6], [4.2, 6.6], [7.7, 0.6]], [[4.2, 6.6], [4.2, 12]]] },
  Z: { w: 8.2, strokes: [[[0.8, 0.6], [7.4, 0.6], [0.8, 12], [7.4, 12]]] },
  a: { w: 7.4, strokes: [makeArcPoints(3.5, 6.1, 2.6, 2.1, -150, 0, 6), [[6.1, 6.1], [6.1, 12]], makeArcPoints(3.4, 9.6, 2.7, 2.4, 0, 360, 12)] },
  b: { w: 7.6, strokes: [[[1, 0.4], [1, 12]], makeArcPoints(3.9, 8.0, 2.9, 4.0, -145, 145, 12)] },
  c: { w: 7.0, strokes: [makeArcPoints(3.9, 8.0, 3.0, 4.0, -40, -320, 12)] },
  d: { w: 7.6, strokes: [[[6.6, 0.4], [6.6, 12]], makeArcPoints(3.7, 8.0, 2.9, 4.0, 35, 325, 12)] },
  e: { w: 7.4, strokes: [[[0.9, 7.8], [6.6, 7.8], ...makeArcPoints(3.75, 8.0, 2.85, 4.0, -5, -320, 14)]] },
  f: { w: 5.2, strokes: [[...makeArcPoints(4.2, 2.5, 2.2, 2.1, -75, -180, 6), [2.0, 12]], [[0.6, 4.6], [4.6, 4.6]]] },
  g: { w: 7.6, strokes: [makeArcPoints(3.7, 8.0, 2.9, 3.9, 0, 360, 12), [[6.6, 4.2], [6.6, 12.2], ...makeArcPoints(3.7, 12.2, 2.9, 2.6, 0, 155, 8)]] },
  h: { w: 7.4, strokes: [[[1, 0.4], [1, 12]], [[1, 6.8], ...makeArcPoints(3.7, 6.8, 2.7, 2.8, -180, 0, 8), [6.4, 12]]] },
  i: { w: 3.0, strokes: [[[1.5, 4.3], [1.5, 12]], [[1.5, 1.3], [1.5, 1.5]]] },
  j: { w: 3.6, strokes: [[[2.2, 4.3], [2.2, 12.6], ...makeArcPoints(0.5, 12.6, 1.7, 2.0, 0, 130, 6)], [[2.2, 1.3], [2.2, 1.5]]] },
  k: { w: 7.0, strokes: [[[1, 0.4], [1, 12]], [[6.2, 4.2], [1.2, 8.6]], [[2.9, 7.2], [6.4, 12]]] },
  l: { w: 3.0, strokes: [[[1.5, 0.4], [1.5, 12]]] },
  m: { w: 10.8, strokes: [[[1, 4.2], [1, 12]], [[1, 6.6], ...makeArcPoints(3.2, 6.6, 2.2, 2.5, -180, 0, 7), [5.4, 12]], [[5.4, 6.6], ...makeArcPoints(7.6, 6.6, 2.2, 2.5, -180, 0, 7), [9.8, 12]]] },
  n: { w: 7.4, strokes: [[[1, 4.2], [1, 12]], [[1, 6.8], ...makeArcPoints(3.7, 6.8, 2.7, 2.8, -180, 0, 8), [6.4, 12]]] },
  o: { w: 7.6, strokes: [makeArcPoints(3.8, 8.0, 3.0, 4.0, 0, 360, 14)] },
  p: { w: 7.6, strokes: [[[1, 4.2], [1, 14.8]], makeArcPoints(3.9, 8.0, 2.9, 4.0, -145, 145, 12)] },
  q: { w: 7.6, strokes: [[[6.6, 4.2], [6.6, 14.8]], makeArcPoints(3.7, 8.0, 2.9, 4.0, 35, 325, 12)] },
  r: { w: 5.2, strokes: [[[1.2, 4.2], [1.2, 12]], [[1.2, 6.8], ...makeArcPoints(3.4, 6.8, 2.2, 2.7, -180, -65, 6)]] },
  s: { w: 6.8, strokes: [[...makeArcPoints(3.4, 6.0, 2.4, 1.9, -25, -265, 8), ...makeArcPoints(3.4, 10.0, 2.5, 2.0, -90, 155, 8)]] },
  t: { w: 5.2, strokes: [[[2.2, 1.4], [2.2, 10.2], ...makeArcPoints(3.7, 10.2, 1.5, 1.8, 180, 75, 5)], [[0.6, 4.5], [4.5, 4.5]]] },
  u: { w: 7.4, strokes: [[[1, 4.2], [1, 9.2], ...makeArcPoints(3.7, 9.2, 2.7, 2.8, 180, 0, 8), [6.4, 4.2]], [[6.4, 4.2], [6.4, 12]]] },
  v: { w: 7.2, strokes: [[[0.7, 4.2], [3.6, 12], [6.5, 4.2]]] },
  w: { w: 10.2, strokes: [[[0.6, 4.2], [2.6, 12], [5.1, 5.2], [7.6, 12], [9.6, 4.2]]] },
  x: { w: 7.0, strokes: [[[0.8, 4.2], [6.2, 12]], [[6.2, 4.2], [0.8, 12]]] },
  y: { w: 7.2, strokes: [[[0.7, 4.2], [3.6, 11.6]], [[6.5, 4.2], [2.5, 14.8]]] },
  z: { w: 6.8, strokes: [[[0.8, 4.2], [6.0, 4.2], [0.8, 12], [6.0, 12]]] },
  '0': { w: 8.2, strokes: [makeArcPoints(4.1, 6.3, 3.3, 5.8, 0, 360, 16)] },
  '1': { w: 6.0, strokes: [[[1.4, 2.6], [3.6, 0.6], [3.6, 12]], [[1.2, 12], [5.6, 12]]] },
  '2': { w: 8.0, strokes: [[...makeArcPoints(4.0, 3.6, 3.1, 3.0, -165, 35, 10), [0.9, 12], [7.3, 12]]] },
  '3': { w: 8.0, strokes: [makeArcPoints(3.9, 3.4, 3.0, 2.8, -155, 90, 9), makeArcPoints(3.9, 9.1, 3.2, 2.9, -90, 165, 9)] },
  '4': { w: 8.4, strokes: [[[5.9, 12], [5.9, 0.6], [0.7, 8.6], [7.8, 8.6]]] },
  '5': { w: 8.0, strokes: [[[6.9, 0.6], [1.4, 0.6], [1.1, 5.8], ...makeArcPoints(4.0, 8.8, 3.2, 3.2, -135, 155, 11)]] },
  '6': { w: 8.2, strokes: [makeArcPoints(4.2, 6.3, 3.3, 5.8, -42, -180, 8), [[0.9, 6.3], [0.9, 8.6]], makeArcPoints(4.1, 8.8, 3.2, 3.2, 0, 360, 12)] },
  '7': { w: 7.8, strokes: [[[0.7, 0.6], [7.1, 0.6], [2.7, 12]]] },
  '8': { w: 8.2, strokes: [makeArcPoints(4.1, 3.4, 2.9, 2.8, 0, 360, 12), makeArcPoints(4.1, 9.1, 3.2, 2.9, 0, 360, 12)] },
  '9': { w: 8.2, strokes: [makeArcPoints(4.1, 3.8, 3.2, 3.2, 0, 360, 12), [[7.3, 3.8], [7.3, 6.4], ...makeArcPoints(4.0, 6.4, 3.3, 5.7, 0, 138, 8)]] },
  '.': { w: 3.0, strokes: [[[1.5, 11.6], [1.5, 11.8]]] },
  ',': { w: 3.2, strokes: [[[1.8, 11.4], [1.0, 13.6]]] },
  ':': { w: 3.2, strokes: [[[1.6, 5.0], [1.6, 5.2]], [[1.6, 11.4], [1.6, 11.6]]] },
  '-': { w: 5.4, strokes: [[[1.0, 7.2], [4.4, 7.2]]] },
  '—': { w: 9.6, strokes: [[[0.8, 7.2], [8.8, 7.2]]] },
  '–': { w: 7.2, strokes: [[[0.8, 7.2], [6.4, 7.2]]] },
  '+': { w: 7.4, strokes: [[[0.8, 7.2], [6.6, 7.2]], [[3.7, 4.2], [3.7, 10.2]]] },
  '=': { w: 7.4, strokes: [[[0.9, 5.2], [6.5, 5.2]], [[0.9, 8.8], [6.5, 8.8]]] },
  '/': { w: 5.6, strokes: [[[4.8, 0.5], [0.8, 12.5]]] },
  '!': { w: 3.4, strokes: [[[1.7, 0.6], [1.7, 8.6]], [[1.7, 11.5], [1.7, 11.7]]] },
  '?': { w: 7.6, strokes: [[...makeArcPoints(3.8, 3.4, 2.8, 2.8, -165, 55, 9), [3.8, 7.2], [3.8, 8.8]], [[3.8, 11.5], [3.8, 11.7]]] },
  '%': { w: 9.4, strokes: [[[8.0, 0.8], [1.4, 12.0]], makeArcPoints(2.2, 2.8, 1.5, 1.8, 0, 360, 10), makeArcPoints(7.2, 10.0, 1.5, 1.8, 0, 360, 10)] },
  '$': { w: 8.2, strokes: [[[4.1, -0.4], [4.1, 13.0]], [...makeArcPoints(4.1, 3.6, 2.9, 2.3, -25, -265, 8), ...makeArcPoints(4.1, 8.8, 3.0, 2.4, -90, 155, 8)]] },
  '₿': { w: 9.0, strokes: [[[3.1, -0.5], [3.1, 13.0]], [[5.3, -0.5], [5.3, 13.0]], [[1.6, 0.8], [5.5, 0.8], ...makeArcPoints(5.5, 3.4, 2.5, 2.6, -90, 90, 7), [1.6, 6.0]], [[5.7, 6.0], ...makeArcPoints(5.7, 8.9, 2.7, 2.8, -90, 90, 7), [1.6, 11.7]], [[2.0, 0.8], [2.0, 11.7]]] },
  '·': { w: 4.0, strokes: [[[2.0, 6.6], [2.0, 6.8]]] },
  '&': { w: 8.8, strokes: [[[7.8, 12.0], [2.2, 5.2], ...makeArcPoints(3.7, 3.0, 2.2, 2.4, 150, -35, 8), [1.5, 7.6], ...makeArcPoints(4.0, 9.5, 2.8, 2.5, 180, -15, 9), [7.6, 6.6]]] },
  '(': { w: 4.4, strokes: [makeArcPoints(4.2, 6.5, 3.0, 6.5, -115, -245, 8)] },
  ')': { w: 4.4, strokes: [makeArcPoints(0.2, 6.5, 3.0, 6.5, -65, 65, 8)] },
  "'": { w: 2.6, strokes: [[[1.3, 0.6], [1.3, 3.4]]] },
  '"': { w: 5.0, strokes: [[[1.4, 0.6], [1.4, 3.4]], [[3.6, 0.6], [3.6, 3.4]]] },
  '#': { w: 8.4, strokes: [[[2.8, 0.8], [1.8, 12.0]], [[6.4, 0.8], [5.4, 12.0]], [[0.8, 4.4], [7.6, 4.4]], [[0.5, 8.4], [7.3, 8.4]]] },
  '×': { w: 7.4, strokes: [[[1.2, 4.0], [6.2, 9.6]], [[6.2, 4.0], [1.2, 9.6]]] },
  '<': { w: 7.2, strokes: [[[5.8, 3.4], [1.4, 7.0], [5.8, 10.6]]] },
  '>': { w: 7.2, strokes: [[[1.4, 3.4], [5.8, 7.0], [1.4, 10.6]]] },
  '→': { w: 9.0, strokes: [[[0.8, 7.0], [8.0, 7.0]], [[5.2, 4.2], [8.0, 7.0], [5.2, 9.8]]] },
};

function getGlyph(ch: string): GlyphDef {
  if (GLYPHS[ch]) return GLYPHS[ch];
  const ascii = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (ascii && GLYPHS[ascii]) return GLYPHS[ascii];
  const upper = ascii.toUpperCase();
  if (upper && GLYPHS[upper]) return GLYPHS[upper];
  return GLYPHS[' '];
}

export function measureVectorTextWidth(text: string, fontSize: number, letterSpacing = 0.04): number {
  const scale = fontSize / 12;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += getGlyph(text[i]).w * scale;
    if (i < text.length - 1) total += fontSize * letterSpacing;
  }
  return total;
}

export function drawVectorText(
  canvas: OgCanvas,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: RgbColor,
  opts: { bold?: boolean; alpha?: number; letterSpacing?: number; align?: 'left' | 'center' | 'right' } = {},
): number {
  const { bold = false, alpha = 1, letterSpacing = 0.04, align = 'left' } = opts;
  const scale = fontSize / 12;
  const strokeR = Math.max(0.85, fontSize * (bold ? 0.068 : 0.048));
  const width = measureVectorTextWidth(text, fontSize, letterSpacing);

  let cursorX = x;
  if (align === 'center') cursorX = x - width / 2;
  else if (align === 'right') cursorX = x - width;

  for (let i = 0; i < text.length; i++) {
    const g = getGlyph(text[i]);
    for (const poly of g.strokes) {
      if (poly.length === 1) {
        canvas.fillCircle(cursorX + poly[0][0] * scale, y + poly[0][1] * scale, strokeR * 1.15, color, alpha);
      } else {
        for (let p = 0; p < poly.length - 1; p++) {
          canvas.drawCapsule(
            cursorX + poly[p][0] * scale,
            y + poly[p][1] * scale,
            cursorX + poly[p + 1][0] * scale,
            y + poly[p + 1][1] * scale,
            strokeR,
            color,
            alpha,
          );
        }
      }
    }
    cursorX += g.w * scale + fontSize * letterSpacing;
  }
  return width;
}

export function wrapVectorText(text: string, fontSize: number, maxWidth: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureVectorTextWidth(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        let last = lines[maxLines - 1];
        while (last.length > 4 && measureVectorTextWidth(`${last}...`, fontSize) > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[maxLines - 1] = `${last}...`;
        return lines;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

let crcTable: Uint32Array | null = null;
function getCrcTable(): Uint32Array {
  if (crcTable) return crcTable;
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[n] = c >>> 0;
  }
  crcTable = tbl;
  return tbl;
}

function crc32(bytes: Uint8Array): number {
  const tbl = getCrcTable();
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = tbl[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function writeU32BE(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = (value >>> 24) & 0xff;
  buf[offset + 1] = (value >>> 16) & 0xff;
  buf[offset + 2] = (value >>> 8) & 0xff;
  buf[offset + 3] = value & 0xff;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  writeU32BE(chunk, 0, data.length);
  chunk[4] = type.charCodeAt(0);
  chunk[5] = type.charCodeAt(1);
  chunk[6] = type.charCodeAt(2);
  chunk[7] = type.charCodeAt(3);
  chunk.set(data, 8);
  writeU32BE(chunk, 8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
  return chunk;
}

export async function encodeRgbPng(canvas: OgCanvas): Promise<Uint8Array> {
  const { width, height, data } = canvas;
  const rowBytes = width * 3;
  const raw = new Uint8Array((rowBytes + 1) * height);

  for (let y = 0; y < height; y++) {
    const outStart = y * (rowBytes + 1);
    raw[outStart] = 1; // PNG Sub filter
    const srcStart = y * width * 4;
    let prevR = 0;
    let prevG = 0;
    let prevB = 0;
    for (let x = 0; x < width; x++) {
      const si = srcStart + x * 4;
      const r = data[si];
      const g = data[si + 1];
      const b = data[si + 2];
      const oi = outStart + 1 + x * 3;
      raw[oi] = (r - prevR) & 0xff;
      raw[oi + 1] = (g - prevG) & 0xff;
      raw[oi + 2] = (b - prevB) & 0xff;
      prevR = r;
      prevG = g;
      prevB = b;
    }
  }

  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, width);
  writeU32BE(ihdr, 4, height);
  ihdr[8] = 8;
  ihdr[9] = 2;

  const ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
  const stream = new Blob([ab]).stream().pipeThrough(new CompressionStream('deflate'));
  const compressed = new Uint8Array(await new Response(stream).arrayBuffer());

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', compressed);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const out = new Uint8Array(signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length);
  let offset = 0;
  for (const part of [signature, ihdrChunk, idatChunk, iendChunk]) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export interface ZeroWasmOgCardSpec {
  brandName: string;
  brandSymbol?: string;
  brandAlphaMask?: { mask: Uint8Array; size: number; glyphColor?: RgbColor };
  eyebrow: string;
  title: string;
  subtitle: string;
  footerLeft?: string;
  footerRight?: string;
  theme?: OgThemeId | OgThemePalette;
  widget?:
    | { kind: 'metric'; value: string; label: string; sublabel?: string }
    | { kind: 'gauge'; score: number; label: string };
}

export async function renderOgCardPng(spec: ZeroWasmOgCardSpec): Promise<Uint8Array> {
  const palette: OgThemePalette =
    typeof spec.theme === 'string'
      ? OG_THEMES[spec.theme]
      : (spec.theme ?? OG_THEMES.obsidian_amber);

  const c = new OgCanvas(OG_WIDTH, OG_HEIGHT);
  c.fillRadialBackdrop(palette);

  c.strokeRoundedRect(26, 26, OG_WIDTH - 52, OG_HEIGHT - 52, 30, 1.5, palette.borderTint, 0.14);
  c.strokeRoundedRect(38, 38, OG_WIDTH - 76, OG_HEIGHT - 76, 22, 1.0, palette.borderTint, 0.07);
  c.drawHorizontalGlowBar(25, 160, OG_WIDTH - 160, 3, palette.accent);

  if (spec.brandAlphaMask) {
    c.stampCircularAlphaMask({
      cx: 88,
      cy: 92,
      radius: 22,
      discColor: palette.accent,
      glyphColor: spec.brandAlphaMask.glyphColor ?? { r: 255, g: 255, b: 255 },
      mask: spec.brandAlphaMask.mask,
      maskSize: spec.brandAlphaMask.size,
    });
  } else {
    c.fillCircle(88, 92, 22, palette.accent, 1);
    drawVectorText(c, (spec.brandSymbol || spec.brandName[0] || 'O').slice(0, 1), 88, 78, 24, { r: 255, g: 255, b: 255 }, {
      bold: true,
      align: 'center',
    });
  }

  drawVectorText(c, spec.brandName.toUpperCase(), 124, 80, 20, palette.textPrimary, {
    bold: true,
    letterSpacing: 0.1,
  });

  const pillText = spec.eyebrow.toUpperCase().slice(0, 42);
  const pillW = Math.min(500, measureVectorTextWidth(pillText, 16, 0.12) + 40);
  c.fillRoundedRect(OG_WIDTH - 70 - pillW, 70, pillW, 40, 20, palette.accent, 0.16);
  c.strokeRoundedRect(OG_WIDTH - 70 - pillW, 70, pillW, 40, 20, 1.5, palette.accent, 0.55);
  drawVectorText(c, pillText, OG_WIDTH - 70 - pillW / 2, 82, 16, palette.accentSoft, {
    bold: true,
    letterSpacing: 0.12,
    align: 'center',
  });

  const hasWidget = Boolean(spec.widget);
  const textMaxW = hasWidget ? 660 : 1040;
  const titleSize = spec.title.length > 52 ? 42 : 50;
  let yCursor = 166;
  for (const line of wrapVectorText(spec.title, titleSize, textMaxW, 3)) {
    drawVectorText(c, line, 72, yCursor, titleSize, palette.textPrimary, {
      bold: true,
      letterSpacing: 0.025,
    });
    yCursor += titleSize * 1.3;
  }

  yCursor += 14;
  for (const line of wrapVectorText(spec.subtitle, 24, textMaxW, 3)) {
    drawVectorText(c, line, 72, yCursor, 24, palette.textMuted, { letterSpacing: 0.02 });
    yCursor += 36;
  }

  if (spec.widget) {
    const wx = 782;
    const wy = 152;
    const ww = 348;
    const wh = 344;
    c.fillRoundedRect(wx, wy, ww, wh, 26, palette.panelFill, 0.94);
    c.strokeRoundedRect(wx, wy, ww, wh, 26, 1.5, palette.accent, 0.35);
    const cx = wx + ww / 2;

    if (spec.widget.kind === 'gauge') {
      const cy = wy + 148;
      c.drawFullRing(cx, cy, 96, 15, palette.borderTint, 0.14);
      const frac = Math.max(0.04, Math.min(1, spec.widget.score / 100));
      const ringColor =
        spec.widget.score >= 80 ? palette.positive : spec.widget.score >= 55 ? palette.accent : palette.negative;
      c.drawArcRing(cx, cy, 96, 15, frac, ringColor, 1);
      drawVectorText(c, String(spec.widget.score), cx, cy - 42, 60, palette.textPrimary, {
        bold: true,
        align: 'center',
      });
      drawVectorText(c, spec.widget.label.toUpperCase().slice(0, 24), cx, wy + 290, 18, palette.accentSoft, {
        bold: true,
        letterSpacing: 0.1,
        align: 'center',
      });
    } else {
      const valSize = spec.widget.value.length > 9 ? 40 : 54;
      drawVectorText(c, spec.widget.value, cx, wy + 104, valSize, palette.accent, {
        bold: true,
        align: 'center',
      });
      wrapVectorText(spec.widget.label, 20, ww - 44, 2).forEach((l, i) =>
        drawVectorText(c, l, cx, wy + 192 + i * 28, 20, palette.textPrimary, {
          bold: true,
          align: 'center',
        }),
      );
      if (spec.widget.sublabel) {
        drawVectorText(c, spec.widget.sublabel.slice(0, 30), cx, wy + 278, 15, palette.textMuted, {
          align: 'center',
        });
      }
    }
  }

  c.drawCapsule(72, 534, OG_WIDTH - 72, 534, 0.75, palette.borderTint, 0.16);
  if (spec.footerLeft) {
    drawVectorText(c, spec.footerLeft.toUpperCase(), 72, 558, 16, palette.accentSoft, {
      bold: true,
      letterSpacing: 0.08,
    });
  }
  if (spec.footerRight) {
    drawVectorText(c, spec.footerRight.toUpperCase(), OG_WIDTH - 72, 558, 16, palette.textMuted, {
      bold: true,
      letterSpacing: 0.08,
      align: 'right',
    });
  }

  return encodeRgbPng(c);
}

export function createOgPngResponse(bytes: Uint8Array, maxAgeSeconds = 86400): Response {
  return new Response(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': `public, max-age=${maxAgeSeconds}`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
