import { computeFluidClamp, type FluidStepValue, type FluidUnit } from '@/engines/typography-engine';
import { BUILT_IN_SPACING_STEP_KEYS, type SpacingConfig } from '@/types/design-system';

export const SPACING_STEP_KEYS = BUILT_IN_SPACING_STEP_KEYS;

export const BUILT_IN_SPACING_SET: ReadonlySet<string> = new Set(BUILT_IN_SPACING_STEP_KEYS);

export type SpacingPairKey = 's-m' | 'm-l' | 'l-2xl';

export interface ComputedSpacingSystem {
  orderedKeys: string[];
  steps: Record<string, FluidStepValue>;
  pairs: Record<SpacingPairKey, FluidStepValue>;
}

export function getSpacingStepKeys(config: SpacingConfig): string[] {
  const keys = Object.keys(config.steps);
  return keys.sort((a, b) => {
    const diff = (config.steps[a] ?? 0) - (config.steps[b] ?? 0);
    if (diff !== 0) return diff;
    const idxA = BUILT_IN_SPACING_STEP_KEYS.indexOf(a as (typeof BUILT_IN_SPACING_STEP_KEYS)[number]);
    const idxB = BUILT_IN_SPACING_STEP_KEYS.indexOf(b as (typeof BUILT_IN_SPACING_STEP_KEYS)[number]);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    return a.localeCompare(b);
  });
}

export function computeSpacingSystem(
  config: SpacingConfig,
  minViewport: number,
  maxViewport: number,
  unit: FluidUnit,
): ComputedSpacingSystem {
  const orderedKeys = getSpacingStepKeys(config);
  const steps: Record<string, FluidStepValue> = {};

  for (const key of orderedKeys) {
    const multiplier = config.steps[key] ?? 1;
    const minPx = config.baseUnitMin * multiplier;
    const maxPx = config.baseUnitMax * multiplier * config.fluidScaleFactor;
    steps[key] = computeFluidClamp(minPx, maxPx, minViewport, maxViewport, unit);
  }

  const sm = steps.sm ?? computeFluidClamp(16, 20, minViewport, maxViewport, unit);
  const md = steps.md ?? computeFluidClamp(24, 30, minViewport, maxViewport, unit);
  const lg = steps.lg ?? computeFluidClamp(32, 40, minViewport, maxViewport, unit);
  const xxl = steps['2xl'] ?? computeFluidClamp(64, 80, minViewport, maxViewport, unit);

  const pairs: Record<SpacingPairKey, FluidStepValue> = {
    's-m': computeFluidClamp(sm.minPx, md.maxPx, minViewport, maxViewport, unit),
    'm-l': computeFluidClamp(md.minPx, lg.maxPx, minViewport, maxViewport, unit),
    'l-2xl': computeFluidClamp(lg.minPx, xxl.maxPx, minViewport, maxViewport, unit),
  };

  return { orderedKeys, steps, pairs };
}
