import googleFontsRaw from '@/data/google-fonts.json';
import {
  BUILT_IN_TYPE_ROLE_KEYS,
  type TypeRoleConfig,
  type TypeScaleStepDef,
  type TypographyConfig,
} from '@/types/design-system';

export type FontCategory = 'sans-serif' | 'serif' | 'display' | 'monospace';

export interface GoogleFontMeta {
  family: string;
  category: FontCategory;
  weights: number[];
}

export const GOOGLE_FONTS: readonly GoogleFontMeta[] = googleFontsRaw as GoogleFontMeta[];

export const TYPE_SCALE_STEPS: ReadonlyArray<TypeScaleStepDef> = [
  { key: 'xs', exponent: -1 },
  { key: 'sm', exponent: -0.5 },
  { key: 'base', exponent: 0 },
  { key: 'lg', exponent: 1 },
  { key: 'xl', exponent: 2 },
  { key: '2xl', exponent: 3 },
  { key: '3xl', exponent: 4 },
  { key: '4xl', exponent: 5 },
] as const;

export const BUILT_IN_TYPE_SCALE_KEYS: ReadonlySet<string> = new Set(
  TYPE_SCALE_STEPS.map((s) => s.key),
);

export const TYPE_SCALE_RATIO_PRESETS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Minor Second (1.067)', value: 1.067 },
  { label: 'Major Second (1.125)', value: 1.125 },
  { label: 'Minor Third (1.200)', value: 1.2 },
  { label: 'Major Third (1.250)', value: 1.25 },
  { label: 'Perfect Fourth (1.333)', value: 1.333 },
  { label: 'Aug. Fourth (1.414)', value: 1.414 },
  { label: 'Perfect Fifth (1.500)', value: 1.5 },
  { label: 'Golden Ratio (1.618)', value: 1.618 },
] as const;

export type FluidUnit = 'vw' | 'cqw';

export interface FluidStepValue {
  minPx: number;
  maxPx: number;
  minRem: number;
  maxRem: number;
  clamp: string;
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function getAllTypeScaleSteps(
  config: TypographyConfig,
): Array<TypeScaleStepDef & { isCustom: boolean }> {
  const custom = (config.customSteps ?? [])
    .filter((s) => !BUILT_IN_TYPE_SCALE_KEYS.has(s.key))
    .map((s) => ({ ...s, isCustom: true }));

  const builtIn = TYPE_SCALE_STEPS.map((s) => ({ ...s, isCustom: false }));
  return [...builtIn, ...custom].sort((a, b) => a.exponent - b.exponent);
}

export function getTypographyRoleKeys(roles: Record<string, TypeRoleConfig>): string[] {
  const builtInSet = new Set<string>(BUILT_IN_TYPE_ROLE_KEYS);
  const builtInPresent = BUILT_IN_TYPE_ROLE_KEYS.filter((k) => Boolean(roles[k]));
  const customKeys = Object.keys(roles).filter((k) => !builtInSet.has(k));
  return [...builtInPresent, ...customKeys];
}

export function computeFluidClamp(
  minPx: number,
  maxPx: number,
  minViewport: number,
  maxViewport: number,
  unit: FluidUnit,
): FluidStepValue {
  const safeMinPx = roundTo(minPx, 2);
  const safeMaxPx = roundTo(maxPx, 2);
  const minRem = roundTo(safeMinPx / 16, 4);
  const maxRem = roundTo(safeMaxPx / 16, 4);

  const lowerRem = Math.min(minRem, maxRem);
  const upperRem = Math.max(minRem, maxRem);

  if (maxViewport <= minViewport || Math.abs(safeMaxPx - safeMinPx) < 0.01) {
    return {
      minPx: safeMinPx,
      maxPx: safeMaxPx,
      minRem,
      maxRem,
      clamp: `${minRem}rem`,
    };
  }

  const slope = (safeMaxPx - safeMinPx) / (maxViewport - minViewport);
  const interceptPx = safeMinPx - slope * minViewport;
  const interceptRem = roundTo(interceptPx / 16, 4);
  const slopeUnit = roundTo(slope * 100, 4);

  const sign = slopeUnit >= 0 ? '+' : '-';
  const absSlope = Math.abs(slopeUnit);

  return {
    minPx: safeMinPx,
    maxPx: safeMaxPx,
    minRem,
    maxRem,
    clamp: `clamp(${lowerRem}rem, ${interceptRem}rem ${sign} ${absSlope}${unit}, ${upperRem}rem)`,
  };
}

export function computeTypographyScale(
  config: TypographyConfig,
  unit: FluidUnit,
): Record<string, FluidStepValue> {
  const scale: Record<string, FluidStepValue> = {};
  const allSteps = getAllTypeScaleSteps(config);

  for (const { key, exponent } of allSteps) {
    const minPx = config.baseSizeMin * Math.pow(config.scaleRatioMin, exponent);
    const maxPx = config.baseSizeMax * Math.pow(config.scaleRatioMax, exponent);
    scale[key] = computeFluidClamp(
      minPx,
      maxPx,
      config.minViewport,
      config.maxViewport,
      unit,
    );
  }

  return scale;
}

export function getFontCategoryFallback(family: string): string {
  const found = GOOGLE_FONTS.find((f) => f.family === family);
  if (!found) return 'system-ui, sans-serif';
  switch (found.category) {
    case 'serif':
      return 'Georgia, Cambria, "Times New Roman", serif';
    case 'monospace':
      return 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    case 'display':
    case 'sans-serif':
    default:
      return 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  }
}

export function formatFontStack(family: string): string {
  return `"${family}", ${getFontCategoryFallback(family)}`;
}

export function buildGoogleFontsUrl(roles: Record<string, TypeRoleConfig>): string | null {
  const familyWeights = new Map<string, Set<number>>();

  for (const role of Object.values(roles)) {
    const meta = GOOGLE_FONTS.find((f) => f.family === role.fontFamily);
    const existing = familyWeights.get(role.fontFamily) ?? new Set<number>();

    if (meta) {
      const validWeight = meta.weights.includes(role.weight)
        ? role.weight
        : meta.weights.reduce((prev, curr) =>
            Math.abs(curr - role.weight) < Math.abs(prev - role.weight) ? curr : prev,
          );
      existing.add(validWeight);
      if (meta.weights.includes(400)) {
        existing.add(400);
      }
    } else {
      existing.add(role.weight);
      existing.add(400);
    }

    familyWeights.set(role.fontFamily, existing);
  }

  if (familyWeights.size === 0) return null;

  const familyParams: string[] = [];
  for (const [family, weights] of familyWeights.entries()) {
    const sorted = Array.from(weights).sort((a, b) => a - b);
    const encodedFamily = encodeURIComponent(family).replace(/%20/g, '+');
    familyParams.push(`family=${encodedFamily}:wght@${sorted.join(';')}`);
  }

  return `https://fonts.googleapis.com/css2?${familyParams.join('&')}&display=swap`;
}

export function syncGoogleFontsLink(roles: Record<string, TypeRoleConfig>): void {
  if (typeof document === 'undefined') return;
  const href = buildGoogleFontsUrl(roles);
  if (!href) return;

  const existing = document.getElementById('elora-google-fonts') as HTMLLinkElement | null;
  if (existing) {
    if (existing.href !== href) {
      existing.href = href;
    }
    return;
  }

  const link = document.createElement('link');
  link.id = 'elora-google-fonts';
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}
