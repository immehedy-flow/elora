import { describe, expect, it } from 'vitest';
import { compilePreviewCssVars } from '@/engines/css-vars-compiler';
import { computeRadiusScale, computeRadiusSystem } from '@/engines/radius-engine';
import { computeSpacingSystem } from '@/engines/spacing-engine';
import {
  buildGoogleFontsUrl,
  computeFluidClamp,
  computeTypographyScale,
  getTypographyRoleKeys,
} from '@/engines/typography-engine';
import { DEFAULT_DESIGN_SYSTEM_DATA } from '@/store/useDesignSystemStore';

describe('typography-engine', () => {
  it('computes accurate fluid clamp() expressions for vw and cqw', () => {
    // At minViewport=375, minPx=16 (1rem); at maxViewport=1440, maxPx=32 (2rem)
    const vwRes = computeFluidClamp(16, 32, 375, 1440, 'vw');
    const cqwRes = computeFluidClamp(16, 32, 375, 1440, 'cqw');

    expect(vwRes.minRem).toBe(1);
    expect(vwRes.maxRem).toBe(2);
    expect(vwRes.clamp).toMatch(/^clamp\(1rem, .+vw, 2rem\)$/);
    expect(cqwRes.clamp).toMatch(/^clamp\(1rem, .+cqw, 2rem\)$/);
  });

  it('produces monotonic scale steps from xs to 4xl and supports custom steps', () => {
    const customConfig = {
      ...DEFAULT_DESIGN_SYSTEM_DATA.typography,
      customSteps: [
        { key: '2xs', exponent: -1.5 },
        { key: '5xl', exponent: 6 },
      ],
    };
    const scale = computeTypographyScale(customConfig, 'cqw');
    expect(scale['2xs']!.minPx).toBeLessThan(scale.xs!.minPx);
    expect(scale.xs!.minPx).toBeLessThan(scale.base!.minPx);
    expect(scale.base!.minPx).toBeLessThan(scale.lg!.minPx);
    expect(scale['3xl']!.maxPx).toBeLessThan(scale['4xl']!.maxPx);
    expect(scale['4xl']!.maxPx).toBeLessThan(scale['5xl']!.maxPx);
  });

  it('includes h5 and h6 in default type roles', () => {
    const keys = getTypographyRoleKeys(DEFAULT_DESIGN_SYSTEM_DATA.typography.roles);
    expect(keys).toContain('h5');
    expect(keys).toContain('h6');
  });

  it('deduplicates families and merges weights in Google Fonts URL', () => {
    const url = buildGoogleFontsUrl(DEFAULT_DESIGN_SYSTEM_DATA.typography.roles);
    expect(url).toContain('family=Bricolage+Grotesque:wght@400;600;700');
    expect(url).toContain('family=Inter:wght@400;500;600');
    expect(url).toContain('family=JetBrains+Mono:wght@400;500');
  });
});

describe('spacing-engine', () => {
  it('computes all 9 fluid spacing steps, custom steps, and 3 fluid pairs', () => {
    const customSpacing = {
      ...DEFAULT_DESIGN_SYSTEM_DATA.spacing,
      steps: {
        ...DEFAULT_DESIGN_SYSTEM_DATA.spacing.steps,
        '4xl': 32,
      },
    };
    const spacing = computeSpacingSystem(customSpacing, 375, 1440, 'cqw');
    expect(spacing.orderedKeys).toContain('4xl');
    expect(spacing.steps['3xs']!.minPx).toBe(4);
    expect(spacing.steps['3xs']!.maxPx).toBe(5);
    expect(spacing.steps['4xl']!.minPx).toBe(128);
    expect(spacing.pairs['s-m'].minPx).toBe(spacing.steps.sm!.minPx);
    expect(spacing.pairs['s-m'].maxPx).toBe(spacing.steps.md!.maxPx);
    expect(spacing.pairs['l-2xl'].maxPx).toBe(spacing.steps['2xl']!.maxPx);
  });
});

describe('radius-engine', () => {
  it('derives proportional border radii from baseRadius', () => {
    const scale = computeRadiusScale(8);
    expect(scale.none).toBe('0px');
    expect(scale.xs).toBe('2px');
    expect(scale.sm).toBe('4px');
    expect(scale.md).toBe('8px');
    expect(scale.lg).toBe('12px');
    expect(scale.xl).toBe('16px');
    expect(scale['2xl']).toBe('24px');
    expect(scale.full).toBe('9999px');
  });

  it('maps component tokens accurately', () => {
    const sys = computeRadiusSystem({
      preset: 'pill',
      baseRadius: 20,
      componentMap: {
        button: 'full',
        input: 'full',
        card: 'xl',
        badge: 'full',
        modal: '2xl',
      },
    });
    expect(sys.components.button).toBe('9999px');
    expect(sys.components.card).toBe('40px');
  });
});

describe('css-vars-compiler', () => {
  it('compiles complete color, typography, spacing, and radius variables', () => {
    const vars = compilePreviewCssVars(DEFAULT_DESIGN_SYSTEM_DATA, 'light');
    expect(vars['--color-primary-500']).toBeDefined();
    expect(vars['--color-bg-canvas']).toBe('#FFFFFF');
    expect(vars['--text-4xl']).toContain('cqw');
    expect(vars['--space-lg']).toContain('cqw');
    expect(vars['--space-s-m']).toContain('cqw');
    expect(vars['--radius-button']).toBe('8px');
    expect(vars['--radius-card']).toBe('12px');
  });
});
