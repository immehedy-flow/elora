import type { RadiusConfig, RadiusScaleKey } from '@/types/design-system';

export const RADIUS_SCALE_KEYS: readonly RadiusScaleKey[] = [
  'none',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  'full',
] as const;

export interface ComputedRadiusSystem {
  scale: Record<RadiusScaleKey, string>;
  components: {
    button: string;
    input: string;
    card: string;
    badge: string;
    modal: string;
  };
}

export function computeRadiusScale(baseRadius: number): Record<RadiusScaleKey, string> {
  const r = Math.max(0, baseRadius);
  return {
    none: '0px',
    xs: `${Math.max(0, Math.round(r * 0.25))}px`,
    sm: `${Math.max(0, Math.round(r * 0.5))}px`,
    md: `${Math.round(r)}px`,
    lg: `${Math.round(r * 1.5)}px`,
    xl: `${Math.round(r * 2)}px`,
    '2xl': `${Math.round(r * 3)}px`,
    full: '9999px',
  };
}

export function computeRadiusSystem(config: RadiusConfig): ComputedRadiusSystem {
  const scale = computeRadiusScale(config.baseRadius);
  return {
    scale,
    components: {
      button: scale[config.componentMap.button],
      input: scale[config.componentMap.input],
      card: scale[config.componentMap.card],
      badge: scale[config.componentMap.badge],
      modal: scale[config.componentMap.modal],
    },
  };
}
