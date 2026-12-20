# `workers-zero-wasm-og`

**Zero-WASM, zero-font-file, zero-dependency `1200×630` True-PNG Open Graph card engine for Cloudflare Workers, Deno, Bun, and Node 22+.**

Built and used in production by **[AI Bitcoin Tutor](https://aibitcointutor.com/open-source)** — powering dynamic 1971 purchasing-power cards, 21M satoshi scarcity cards, self-custody scorecards, and verified diplomas on Cloudflare Workers.

---

## Why This Exists

Generating dynamic `og:image` / X share PNGs on Cloudflare Workers traditionally requires bundling `satori` + `@resvg/resvg-wasm` + `.ttf` font files—adding **~2.2 MB** to your Worker upload and blowing past lean Worker size budgets.

`workers-zero-wasm-og` renders anti-aliased `1200×630` Truecolor PNGs in **`~28 KB` of pure TypeScript** (`0` runtime dependencies, `0` WASM binaries, `0` `.ttf` files) using:
- **Signed Distance Field (SDF) Anti-Aliased Primitives:** Rounded rectangles, double-bezel strokes, radial lighting, progress rings, and specular glow bars.
- **Proportional Geometric Vector Typography:** Clean sans-serif glyph renderer with automatic line-wrapping and letter-spacing.
- **Bilinear Grayscale Alpha-Mask Logo Stamping:** Stamp any custom brand mark cleanly at arbitrary radii.
- **Native Web `CompressionStream('deflate')` RFC 2083 PNG Encoder:** Sub-filtered RGB scanlines + CRC-32 chunks in `<12 ms` per card.

---

## Quickstart (Cloudflare Workers / Hono)

```ts
import { createOgPngResponse, renderOgCardPng } from 'workers-zero-wasm-og';

export default {
  async fetch(): Promise<Response> {
    const png = await renderOgCardPng({
      brandName: 'AI Bitcoin Tutor',
      brandSymbol: '₿',
      eyebrow: 'ZERO-WASM EDGE PNG',
      title: 'Dynamic 1200x630 Open Graph Cards in 28KB of Pure TypeScript',
      subtitle: 'Zero resvg-wasm, zero .ttf font files, <12ms edge render.',
      footerLeft: 'aibitcointutor.com/open-source',
      footerRight: 'MIT LICENSE',
      theme: 'obsidian_amber', // 'obsidian_amber' | 'midnight_emerald' | 'cotton_paper'
      widget: {
        kind: 'metric',
        value: '0 KB',
        label: 'WASM Binary Overhead',
        sublabel: '<12ms Edge Cold Render',
      },
    });

    return createOgPngResponse(png);
  },
};
```

---

## Running the Test Suite

```bash
npm test
```

## License

MIT © [AI Bitcoin Tutor](https://aibitcointutor.com)
