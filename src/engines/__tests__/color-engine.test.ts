import { describe, expect, it } from 'vitest';
import {
  computeColorSystem,
  computeColorSystemFromData,
  formatHexString,
  formatOklchString,
  generateNeutralRamp,
  generateOklchRamp,
  getContrastReport,
  getOrderedPaletteIds,
  getOrderedSemanticKeys,
  isValidSrgbColor,
  parseToOklch,
} from '@/engines/color-engine';
import { DEFAULT_DESIGN_SYSTEM_DATA } from '@/store/useDesignSystemStore';
import { RAMP_STEPS } from '@/types/design-system';

describe('color-engine', () => {
  it('generates a complete 50-950 OKLCH ramp within sRGB gamut', () => {
    const { ramp, anchorStep } = generateOklchRamp('#2563EB');
    expect(RAMP_STEPS).toContain(anchorStep);
    expect(ramp[anchorStep]).toBe('#2563EB');

    let prevLightness = 1.1;
    for (const step of RAMP_STEPS) {
      const hex = ramp[step];
      expect(hex).toMatch(/^#[0-9A-F]{6}$/);
      expect(isValidSrgbColor(hex)).toBe(true);
      const { l } = parseToOklch(hex);
      expect(l).toBeLessThanOrEqual(prevLightness);
      prevLightness = l;
    }
  });

  it('keeps pure neutral mode at zero chroma across all steps', () => {
    const pureRamp = generateNeutralRamp('pure', 0.02, '#2563EB');
    for (const step of RAMP_STEPS) {
      const { c } = parseToOklch(pureRamp[step]);
      expect(c).toBeLessThan(0.002);
    }
  });

  it('applies brand hue to neutral ramp in brand tint mode', () => {
    const brandRamp = generateNeutralRamp('brand', 0.015, '#10B981');
    const mid = parseToOklch(brandRamp[500]);
    const seed = parseToOklch('#10B981');
    expect(mid.c).toBeGreaterThan(0.005);
    expect(Math.abs((mid.h ?? 0) - (seed.h ?? 0))).toBeLessThan(12);
  });

  it('auto-selects accessible accentForeground using APCA/WCAG', () => {
    const brightYellow = computeColorSystem({
      primary: '#FACC15',
      secondary: '#1E293B',
      neutralTint: 'pure',
      neutralTintStrength: 0,
    });
    const darkReport = getContrastReport(
      brightYellow.semantic.light.accentForeground,
      brightYellow.semantic.light.accentDefault,
    );
    expect(darkReport.wcagRatio).toBeGreaterThan(4.5);

    const deepBlue = computeColorSystem({
      primary: '#1D4ED8',
      secondary: '#0F172A',
      neutralTint: 'cool',
      neutralTintStrength: 0.008,
    });
    const blueReport = getContrastReport(
      deepBlue.semantic.light.accentForeground,
      deepBlue.semantic.light.accentDefault,
    );
    expect(blueReport.wcagRatio).toBeGreaterThan(4.5);
  });

  it('merges ramp and semantic overrides cleanly', () => {
    const system = computeColorSystem(
      {
        primary: '#2563EB',
        secondary: '#0F172A',
        neutralTint: 'cool',
        neutralTintStrength: 0.008,
      },
      { primary: { 500: '#FF0066' } },
      { light: { bgCanvas: '#F1F5F9' }, dark: {} },
    );

    expect(system.ramps.primary[500]).toBe('#FF0066');
    expect(system.semantic.light.bgCanvas).toBe('#F1F5F9');
  });

  it('formats clean OKLCH and hex strings', () => {
    expect(formatOklchString('#FFFFFF')).toMatch(/^oklch\(1 0 0\)$/);
    expect(formatHexString('oklch(0.6 0.18 250)')).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('generates ramps for custom palettes and respects custom palette/semantic ordering', () => {
    const customData = {
      ...DEFAULT_DESIGN_SYSTEM_DATA,
      colors: {
        ...DEFAULT_DESIGN_SYSTEM_DATA.colors,
        customPalettes: [{ id: 'coral', label: 'Coral', seed: '#F97316' }],
        paletteOrder: ['coral', 'primary', 'secondary', 'accent', 'neutral'],
        customSemantic: [{ key: 'surface-highlight', light: '#FEF3C7', dark: '#451A03' }],
        semanticOrder: ['surface-highlight', 'bgCanvas', 'textPrimary'],
      },
    };

    const sys = computeColorSystemFromData(customData);
    expect(sys.ramps.coral).toBeDefined();
    expect(sys.ramps.coral![500]).toMatch(/^#[0-9A-F]{6}$/);

    const paletteIds = getOrderedPaletteIds(customData.colors);
    expect(paletteIds[0]).toBe('coral');

    const semanticKeys = getOrderedSemanticKeys(customData.colors);
    expect(semanticKeys[0]).toBe('surface-highlight');
    expect(semanticKeys).toContain('statusInfo');
  });
});
