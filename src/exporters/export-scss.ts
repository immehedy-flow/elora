import {
  computeColorSystemFromData,
  formatHexString,
  formatOklchString,
  getCustomSemanticMap,
  getOrderedPaletteIds,
  getOrderedSemanticKeys,
} from '@/engines/color-engine';
import { computeRadiusSystem, RADIUS_SCALE_KEYS } from '@/engines/radius-engine';
import { computeSpacingSystem } from '@/engines/spacing-engine';
import {
  computeTypographyScale,
  formatFontStack,
  getAllTypeScaleSteps,
} from '@/engines/typography-engine';
import type { ExportOptions } from '@/exporters/export-css';
import {
  RAMP_STEPS,
  type DesignSystemData,
  type SemanticColorTokens,
} from '@/types/design-system';

const SEMANTIC_SCSS_MAP: ReadonlyArray<{ key: keyof SemanticColorTokens; name: string }> = [
  { key: 'bgCanvas', name: 'bg-canvas' },
  { key: 'bgSurface', name: 'bg-surface' },
  { key: 'bgSurfaceHover', name: 'bg-surface-hover' },
  { key: 'bgElevated', name: 'bg-elevated' },
  { key: 'borderSubtle', name: 'border-subtle' },
  { key: 'borderStrong', name: 'border-strong' },
  { key: 'textPrimary', name: 'text-primary' },
  { key: 'textSecondary', name: 'text-secondary' },
  { key: 'textMuted', name: 'text-muted' },
  { key: 'accentDefault', name: 'accent-default' },
  { key: 'accentHover', name: 'accent-hover' },
  { key: 'accentSubtle', name: 'accent-subtle' },
  { key: 'accentForeground', name: 'accent-foreground' },
  { key: 'secondaryDefault', name: 'secondary-default' },
  { key: 'secondaryForeground', name: 'secondary-foreground' },
  { key: 'statusSuccess', name: 'status-success' },
  { key: 'statusWarning', name: 'status-warning' },
  { key: 'statusDanger', name: 'status-danger' },
  { key: 'statusInfo', name: 'status-info' },
];

export function exportScssTokens(
  data: DesignSystemData,
  options: ExportOptions = {},
): string {
  const colorFormat = options.colorFormat ?? 'oklch';
  const fmtColor = (c: string) =>
    colorFormat === 'hex' ? formatHexString(c) : formatOklchString(c);

  const colorSystem = computeColorSystemFromData(data);
  const paletteIds = getOrderedPaletteIds(data.colors);
  const semanticKeys = getOrderedSemanticKeys(data.colors);
  const customSemanticMap = getCustomSemanticMap(data.colors.customSemantic);
  const scssNameByKey: Record<string, string> = Object.fromEntries(
    SEMANTIC_SCSS_MAP.map((entry) => [entry.key, entry.name]),
  );
  const typeSteps = getAllTypeScaleSteps(data.typography);
  const typeScale = computeTypographyScale(data.typography, 'vw');
  const spacingSystem = computeSpacingSystem(
    data.spacing,
    data.typography.minViewport,
    data.typography.maxViewport,
    'vw',
  );
  const radiusSystem = computeRadiusSystem(data.radius);

  const lines: string[] = [
    `// ${data.meta.name || 'Elora Design System'} — SCSS Tokens`,
    '',
    '// Primitive Color Ramps',
  ];

  for (const role of paletteIds) {
    const ramp = colorSystem.ramps[role];
    if (!ramp) continue;
    for (const step of RAMP_STEPS) {
      lines.push(`$color-${role}-${step}: ${fmtColor(ramp[step])};`);
    }
  }

  lines.push('', '// Font Families');
  lines.push(`$font-heading: ${formatFontStack(data.typography.roles.h1?.fontFamily ?? 'Inter')};`);
  lines.push(`$font-body: ${formatFontStack(data.typography.roles.body?.fontFamily ?? 'Inter')};`);
  lines.push(`$font-mono: ${formatFontStack(data.typography.roles.mono?.fontFamily ?? 'JetBrains Mono')};`);

  lines.push('', '// Fluid Typography Scale');
  for (const { key } of typeSteps) {
    const stepVal = typeScale[key];
    if (stepVal) {
      lines.push(`$text-${key}: ${stepVal.clamp};`);
    }
  }

  lines.push('', '// Fluid Spacing');
  for (const key of spacingSystem.orderedKeys) {
    const stepVal = spacingSystem.steps[key];
    if (stepVal) {
      lines.push(`$space-${key}: ${stepVal.clamp};`);
    }
  }
  lines.push(`$space-s-m: ${spacingSystem.pairs['s-m'].clamp};`);
  lines.push(`$space-m-l: ${spacingSystem.pairs['m-l'].clamp};`);
  lines.push(`$space-l-2xl: ${spacingSystem.pairs['l-2xl'].clamp};`);

  lines.push('', '// Border Radius');
  for (const key of RADIUS_SCALE_KEYS) {
    lines.push(`$radius-${key}: ${radiusSystem.scale[key]};`);
  }
  lines.push(`$radius-button: ${radiusSystem.components.button};`);
  lines.push(`$radius-input: ${radiusSystem.components.input};`);
  lines.push(`$radius-card: ${radiusSystem.components.card};`);
  lines.push(`$radius-badge: ${radiusSystem.components.badge};`);
  lines.push(`$radius-modal: ${radiusSystem.components.modal};`);

  lines.push('', '@mixin elora-light-theme {');
  for (const key of semanticKeys) {
    const name = scssNameByKey[key] ?? key;
    const rawVal =
      key in colorSystem.semantic.light
        ? colorSystem.semantic.light[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.light;
    if (!rawVal) continue;
    lines.push(`  --color-${name}: #{${fmtColor(rawVal)}};`);
  }
  lines.push('}', '');

  lines.push('@mixin elora-dark-theme {');
  for (const key of semanticKeys) {
    const name = scssNameByKey[key] ?? key;
    const rawVal =
      key in colorSystem.semantic.dark
        ? colorSystem.semantic.dark[key as keyof SemanticColorTokens]
        : customSemanticMap[key]?.dark;
    if (!rawVal) continue;
    lines.push(`  --color-${name}: #{${fmtColor(rawVal)}};`);
  }
  lines.push('}', '');

  lines.push(':root {', '  @include elora-light-theme;', '}', '');
  lines.push('[data-theme="dark"] {', '  @include elora-dark-theme;', '}', '');

  return lines.join('\n');
}
