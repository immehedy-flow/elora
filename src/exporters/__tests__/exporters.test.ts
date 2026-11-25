import { describe, expect, it } from 'vitest';
import { BRAND_PRESETS } from '@/data/presets';
import { GOOGLE_FONTS } from '@/engines/typography-engine';
import { exportCssVariables } from '@/exporters/export-css';
import { exportDtcgJson } from '@/exporters/export-dtcg';
import { exportScssTokens } from '@/exporters/export-scss';
import { exportTailwindTheme } from '@/exporters/export-tailwind';
import { decodeDesignSystemHash, encodeDesignSystemHash } from '@/store/share-url';
import { DEFAULT_DESIGN_SYSTEM_DATA } from '@/store/useDesignSystemStore';

describe('exporters & sharing', () => {
  it('exports valid CSS Variables with :root and [data-theme="dark"] in oklch and hex', () => {
    const oklchCss = exportCssVariables(DEFAULT_DESIGN_SYSTEM_DATA, { colorFormat: 'oklch' });
    expect(oklchCss).toContain(':root {');
    expect(oklchCss).toContain('[data-theme="dark"] {');
    expect(oklchCss).toContain('--color-primary-500: oklch(');
    expect(oklchCss).toContain('vw');

    const hexCss = exportCssVariables(DEFAULT_DESIGN_SYSTEM_DATA, { colorFormat: 'hex' });
    expect(hexCss).toContain('--color-primary-500: #');
  });

  it('exports Tailwind v4 theme with @import "tailwindcss" and @theme', () => {
    const tw = exportTailwindTheme(DEFAULT_DESIGN_SYSTEM_DATA);
    expect(tw).toContain('@import "tailwindcss";');
    expect(tw).toContain('@theme inline {');
    expect(tw).toContain('@theme {');
    expect(tw).toContain('--color-accent-default:');
    expect(tw).toContain('--radius-card:');
  });

  it('exports W3C DTCG 2025.10 valid JSON with structured color and dimension values', () => {
    const raw = exportDtcgJson(DEFAULT_DESIGN_SYSTEM_DATA);
    const parsed = JSON.parse(raw) as {
      $schema: string;
      primitive: { color: { primary: Record<string, { $value: { colorSpace: string } }> } };
      semantic: { light: Record<string, unknown>; dark: Record<string, unknown> };
      spacing: { md: { $value: { value: number; unit: string } } };
    };

    expect(parsed.$schema).toContain('2025.10');
    expect(parsed.primitive.color.primary['500']?.$value.colorSpace).toBe('oklch');
    expect(parsed.semantic.light).toBeDefined();
    expect(parsed.semantic.dark).toBeDefined();
    expect(parsed.spacing.md.$value.unit).toBe('rem');
  });

  it('exports SCSS tokens and theme mixins', () => {
    const scss = exportScssTokens(DEFAULT_DESIGN_SYSTEM_DATA);
    expect(scss).toContain('$color-primary-500:');
    expect(scss).toContain('@mixin elora-light-theme');
    expect(scss).toContain('@mixin elora-dark-theme');
  });

  it('round-trips DesignSystemData cleanly through lz-string hash', () => {
    const preset = BRAND_PRESETS[2]!.data;
    const hash = encodeDesignSystemHash(preset);
    expect(hash.startsWith('#s=')).toBe(true);
    const decoded = decodeDesignSystemHash(hash);
    expect(decoded).toEqual(preset);
    expect(decodeDesignSystemHash('#invalid')).toBeNull();
  });

  it('validates that all brand presets reference registered Google Fonts', () => {
    const knownFamilies = new Set(GOOGLE_FONTS.map((f) => f.family));
    expect(BRAND_PRESETS.length).toBeGreaterThanOrEqual(10);
    for (const preset of BRAND_PRESETS) {
      for (const role of Object.values(preset.data.typography.roles)) {
        expect(knownFamilies.has(role.fontFamily)).toBe(true);
      }
    }
  });
});
