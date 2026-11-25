import {
  computeColorSystemFromData,
  formatHexString,
  getCustomSemanticMap,
  getOrderedPaletteIds,
  getOrderedSemanticKeys,
  parseToOklch,
} from '@/engines/color-engine';
import { computeRadiusSystem, RADIUS_SCALE_KEYS } from '@/engines/radius-engine';
import { computeSpacingSystem } from '@/engines/spacing-engine';
import {
  computeTypographyScale,
  getAllTypeScaleSteps,
  getTypographyRoleKeys,
} from '@/engines/typography-engine';
import type { ExportOptions } from '@/exporters/export-css';
import {
  RAMP_STEPS,
  type DesignSystemData,
  type SemanticColorTokens,
} from '@/types/design-system';

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function toDtcgColorValue(color: string, format: 'oklch' | 'hex') {
  if (format === 'hex') {
    return {
      colorSpace: 'srgb',
      components: [
        round3(parseInt(formatHexString(color).slice(1, 3), 16) / 255),
        round3(parseInt(formatHexString(color).slice(3, 5), 16) / 255),
        round3(parseInt(formatHexString(color).slice(5, 7), 16) / 255),
      ],
      alpha: 1,
      hex: formatHexString(color),
    };
  }
  const oklch = parseToOklch(color);
  const c = round3(oklch.c);
  return {
    colorSpace: 'oklch',
    components: [round3(oklch.l), c, c === 0 ? 0 : round3(oklch.h ?? 0)],
    alpha: 1,
    hex: formatHexString(color),
  };
}

export function exportDtcgJson(
  data: DesignSystemData,
  options: ExportOptions = {},
): string {
  const colorFormat = options.colorFormat ?? 'oklch';
  const colorSystem = computeColorSystemFromData(data);
  const paletteIds = getOrderedPaletteIds(data.colors);
  const semanticKeys = getOrderedSemanticKeys(data.colors);
  const customSemanticMap = getCustomSemanticMap(data.colors.customSemantic);
  const typeSteps = getAllTypeScaleSteps(data.typography);
  const typeScale = computeTypographyScale(data.typography, 'vw');
  const spacingSystem = computeSpacingSystem(
    data.spacing,
    data.typography.minViewport,
    data.typography.maxViewport,
    'vw',
  );
  const radiusSystem = computeRadiusSystem(data.radius);

  const primitiveColors: Record<string, unknown> = {
    $type: 'color',
  };

  for (const role of paletteIds) {
    const ramp = colorSystem.ramps[role];
    if (!ramp) continue;
    const group: Record<string, unknown> = {};
    for (const step of RAMP_STEPS) {
      group[String(step)] = {
        $value: toDtcgColorValue(ramp[step], colorFormat),
        $description: `${role} ${step}`,
      };
    }
    primitiveColors[role] = group;
  }

  const buildSemanticGroup = (tokens: SemanticColorTokens, mode: 'light' | 'dark') => {
    const group: Record<string, unknown> = { $type: 'color' };
    for (const key of semanticKeys) {
      const val =
        key in tokens
          ? tokens[key as keyof SemanticColorTokens]
          : customSemanticMap[key]?.[mode];
      if (!val) continue;
      group[key] = {
        $value: toDtcgColorValue(val, colorFormat),
        $description: `Semantic ${key} (${mode})`,
      };
    }
    return group;
  };

  const typeSizeGroup: Record<string, unknown> = { $type: 'dimension' };
  for (const { key } of typeSteps) {
    const step = typeScale[key];
    if (!step) continue;
    typeSizeGroup[key] = {
      $value: { value: step.maxRem, unit: 'rem' },
      $description: `Fluid step ${key} (${step.minPx}px–${step.maxPx}px)`,
      $extensions: {
        'com.elora.fluid': {
          minPx: step.minPx,
          maxPx: step.maxPx,
          clamp: step.clamp,
        },
      },
    };
  }

  const typeRoleGroup: Record<string, unknown> = { $type: 'typography' };
  for (const roleKey of getTypographyRoleKeys(data.typography.roles)) {
    const role = data.typography.roles[roleKey];
    if (!role) continue;
    typeRoleGroup[roleKey] = {
      $value: {
        fontFamily: [role.fontFamily],
        fontSize: `{typography.scale.${role.scaleStep}}`,
        fontWeight: role.weight,
        letterSpacing: { value: role.letterSpacing, unit: 'rem' },
        lineHeight: role.lineHeight,
      },
      $description: `Typography role ${roleKey}`,
    };
  }

  const spacingGroup: Record<string, unknown> = { $type: 'dimension' };
  for (const key of spacingSystem.orderedKeys) {
    const step = spacingSystem.steps[key];
    if (!step) continue;
    spacingGroup[key] = {
      $value: { value: step.maxRem, unit: 'rem' },
      $description: `Spacing ${key} (${step.minPx}px–${step.maxPx}px)`,
      $extensions: {
        'com.elora.fluid': {
          minPx: step.minPx,
          maxPx: step.maxPx,
          clamp: step.clamp,
        },
      },
    };
  }

  const radiusScaleGroup: Record<string, unknown> = { $type: 'dimension' };
  for (const key of RADIUS_SCALE_KEYS) {
    const pxNum = parseInt(radiusSystem.scale[key], 10);
    radiusScaleGroup[key] = {
      $value: { value: pxNum, unit: 'px' },
      $description: `Radius ${key}`,
    };
  }

  const radiusComponentGroup: Record<string, unknown> = { $type: 'dimension' };
  (Object.keys(data.radius.componentMap) as Array<keyof typeof data.radius.componentMap>).forEach(
    (comp) => {
      const target = data.radius.componentMap[comp];
      radiusComponentGroup[comp] = {
        $value: `{radius.scale.${target}}`,
        $description: `Component radius for ${comp}`,
      };
    },
  );

  const doc = {
    $schema: 'https://tr.designtokens.org/format/2025.10/',
    $description: `${data.meta.name || 'Elora Design System'} — W3C DTCG 2025.10 Tokens`,
    primitive: {
      color: primitiveColors,
    },
    semantic: {
      light: buildSemanticGroup(colorSystem.semantic.light, 'light'),
      dark: buildSemanticGroup(colorSystem.semantic.dark, 'dark'),
    },
    typography: {
      scale: typeSizeGroup,
      roles: typeRoleGroup,
    },
    spacing: spacingGroup,
    radius: {
      scale: radiusScaleGroup,
      component: radiusComponentGroup,
    },
  };

  return JSON.stringify(doc, null, 2);
}
