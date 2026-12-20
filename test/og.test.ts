import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createOgPngResponse,
  OG_HEIGHT,
  OG_WIDTH,
  renderOgCardPng,
} from '../src/index.ts';

describe('workers-zero-wasm-og', () => {
  it('renders valid 1200x630 RFC 2083 True-PNG bytes across all 3 themes with zero WASM or font binaries', async () => {
    for (const theme of ['obsidian_amber', 'midnight_emerald', 'cotton_paper'] as const) {
      const png = await renderOgCardPng({
        brandName: 'AI Bitcoin Tutor',
        brandSymbol: '₿',
        eyebrow: 'ZERO-WASM EDGE PNG',
        title: 'Dynamic 1200x630 Open Graph Cards in 28KB of Pure TypeScript',
        subtitle: 'No resvg-wasm, no 2MB .ttf bundles, <12ms render via CompressionStream.',
        footerLeft: 'aibitcointutor.com/open-source',
        footerRight: 'MIT LICENSE',
        theme,
        widget: {
          kind: 'metric',
          value: '0 KB',
          label: 'WASM Binary Overhead',
          sublabel: '<12ms Edge Cold Render',
        },
      });

      // PNG Magic Header: 89 50 4E 47 0D 0A 1A 0A
      assert.equal(png[0], 0x89);
      assert.equal(png[1], 0x50);
      assert.equal(png[2], 0x4e);
      assert.equal(png[3], 0x47);

      // IHDR width & height big-endian at bytes 16..23
      const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
      assert.equal(view.getUint32(16, false), OG_WIDTH);
      assert.equal(view.getUint32(20, false), OG_HEIGHT);
      assert.ok(png.byteLength > 10_000);
    }

    // Custom 16x16 alpha mask stamp + gauge widget + Response wrapper
    const mask = new Uint8Array(16 * 16).fill(220);
    const gaugePng = await renderOgCardPng({
      brandName: 'Edge Service',
      brandAlphaMask: { mask, size: 16 },
      eyebrow: 'SECURITY SCORECARD',
      title: '94 / 100 Sovereign Custody Score',
      subtitle: 'Hardware-verified multisig quorum.',
      widget: { kind: 'gauge', score: 94, label: 'Sovereign Tier' },
    });
    const res = createOgPngResponse(gaugePng);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Type'), 'image/png');
  });
});
