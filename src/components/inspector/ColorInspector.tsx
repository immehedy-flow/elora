import * as Popover from '@radix-ui/react-popover';
import { GripVertical, Lock, Plus, RotateCcw, Unlock, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { ColorSwatch } from '@/components/ui/ColorSwatch';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import {
  computeColorSystem,
  formatHexString,
  formatOklchString,
  getContrastReport,
  getCustomSemanticMap,
  getOrderedPaletteIds,
  getOrderedSemanticKeys,
  normalizeHex,
} from '@/engines/color-engine';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import {
  BUILT_IN_COLOR_PALETTE_ROLES,
  BUILT_IN_SEMANTIC_TOKEN_KEYS,
  RAMP_STEPS,
  type NeutralTintMode,
  type RampStep,
  type SemanticTokenKey,
} from '@/types/design-system';

const NEUTRAL_TINT_OPTIONS: readonly SegmentedOption<NeutralTintMode>[] = [
  { value: 'pure', label: 'Pure' },
  { value: 'warm', label: 'Warm' },
  { value: 'cool', label: 'Cool' },
  { value: 'brand', label: 'Brand' },
];

const BUILT_IN_PALETTE_LABELS: Record<string, string> = {
  primary: 'Primary',
  secondary: 'Secondary',
  accent: 'Accent',
  neutral: 'Neutral',
};

const SEMANTIC_LABELS: Record<string, string> = {
  bgCanvas: 'bg.canvas',
  bgSurface: 'bg.surface',
  bgSurfaceHover: 'bg.surface-hover',
  bgElevated: 'bg.elevated',
  borderSubtle: 'border.subtle',
  borderStrong: 'border.strong',
  textPrimary: 'text.primary',
  textSecondary: 'text.secondary',
  textMuted: 'text.muted',
  accentDefault: 'accent.default',
  accentHover: 'accent.hover',
  accentSubtle: 'accent.subtle',
  accentForeground: 'accent.foreground',
  secondaryDefault: 'secondary.default',
  secondaryForeground: 'secondary.foreground',
  statusSuccess: 'status.success',
  statusWarning: 'status.warning',
  statusDanger: 'status.danger',
  statusInfo: 'status.info',
};

const BUILT_IN_PALETTE_SET: ReadonlySet<string> = new Set(BUILT_IN_COLOR_PALETTE_ROLES);
const BUILT_IN_SEMANTIC_SET: ReadonlySet<string> = new Set(BUILT_IN_SEMANTIC_TOKEN_KEYS);

function reorderList(list: string[], fromId: string, toId: string): string[] {
  if (fromId === toId) return list;
  const fromIndex = list.indexOf(fromId);
  const toIndex = list.indexOf(toId);
  if (fromIndex === -1 || toIndex === -1) return list;
  const next = list.slice();
  const [moved] = next.splice(fromIndex, 1);
  if (moved !== undefined) {
    next.splice(toIndex, 0, moved);
  }
  return next;
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((item, idx) => item === b[idx]);
}

interface SeedFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  onClear?: () => void;
  clearTitle?: string;
}

function SeedColorField({ label, value, onChange, onClear, clearTitle }: SeedFieldProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commitHex = (raw: string) => {
    const cleaned = raw.startsWith('#') ? raw : `#${raw}`;
    if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
      onChange(cleaned.toUpperCase());
      setDraft(cleaned.toUpperCase());
    } else {
      setDraft(value);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-[12px] font-medium text-[var(--elora-text-secondary)]">
        {label}
      </span>
      <div className="flex shrink-0 items-center gap-1.5">
        <label className="relative flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-[6px] border border-[var(--elora-border-strong)]">
          <input
            type="color"
            aria-label={`${label} color picker`}
            value={normalizeHex(value)}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              setDraft(next);
              onChange(next);
            }}
            className="absolute inset-0 h-10 w-10 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <input
          type="text"
          aria-label={`${label} hex`}
          value={draft}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const cleaned = next.startsWith('#') ? next : `#${next}`;
            if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
              onChange(cleaned.toUpperCase());
            }
          }}
          onBlur={() => commitHex(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commitHex(draft);
              e.currentTarget.blur();
            }
          }}
          className="elora-mono elora-tabular elora-focus-ring h-7 w-[86px] rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] uppercase text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
        />
        {onClear ? (
          <button
            type="button"
            onClick={onClear}
            title={clearTitle ?? 'Remove color'}
            aria-label={clearTitle ?? `Remove ${label}`}
            className="elora-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[11px] text-[var(--elora-text-muted)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface SwatchEditorPopoverProps {
  tokenName: string;
  currentColor: string;
  autoColor?: string;
  isOverridden: boolean;
  onOverride: (hex: string) => void;
  onReset?: () => void;
  children: React.ReactNode;
}

function SwatchEditorPopover({
  tokenName,
  currentColor,
  autoColor,
  isOverridden,
  onOverride,
  onReset,
  children,
}: SwatchEditorPopoverProps) {
  const [draft, setDraft] = useState(currentColor);

  useEffect(() => {
    setDraft(currentColor);
  }, [currentColor]);

  const oklchStr = useMemo(() => formatOklchString(currentColor), [currentColor]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          sideOffset={10}
          align="start"
          className="z-50 w-[236px] rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-3 text-[var(--elora-text-primary)]"
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="elora-mono truncate text-[11px] font-semibold">
              {tokenName}
            </span>
            {isOverridden && onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="elora-focus-ring inline-flex h-5 items-center gap-1 rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 text-[10px] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Reset</span>
              </button>
            ) : (
              <span className="text-[10px] text-[var(--elora-text-muted)]">
                {onReset ? 'Auto' : 'Custom'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-[6px] border border-[var(--elora-border-strong)]">
              <input
                type="color"
                aria-label={`Override ${tokenName}`}
                value={formatHexString(currentColor)}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase();
                  setDraft(next);
                  onOverride(next);
                }}
                className="absolute inset-0 h-11 w-11 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                const next = e.target.value;
                setDraft(next);
                const cleaned = next.startsWith('#') ? next : `#${next}`;
                if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
                  onOverride(cleaned.toUpperCase());
                }
              }}
              className="elora-mono elora-tabular elora-focus-ring h-8 w-full min-w-0 rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] uppercase text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
            />
          </div>

          <div className="mt-2 flex flex-col gap-0.5 rounded-[5px] bg-[var(--elora-bg-surface)] px-2 py-1.5">
            <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-secondary)]">
              {oklchStr}
            </span>
            {isOverridden && autoColor ? (
              <span className="elora-mono text-[10px] text-[var(--elora-text-muted)]">
                Auto: {autoColor}
              </span>
            ) : null}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function AddPalettePopover({
  onAdd,
}: {
  onAdd: (name: string, seed: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [seed, setSeed] = useState('#10B981');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name, normalizeHex(seed, '#10B981'));
    setName('');
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="elora-focus-ring inline-flex h-5 items-center gap-0.5 rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 text-[10px] font-medium text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
        >
          <Plus className="h-2.5 w-2.5" />
          <span>Add</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={8}
          className="z-50 flex w-[236px] flex-col gap-2.5 rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-3 text-[var(--elora-text-primary)]"
        >
          <span className="text-[11px] font-semibold">Add Custom Color Ramp</span>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="flex min-w-0 flex-col gap-1">
              <span className="text-[10px] text-[var(--elora-text-muted)]">Palette Name</span>
              <input
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. tertiary or coral"
                className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
              />
            </label>
            <div className="flex items-center gap-2">
              <label className="relative h-7 w-7 shrink-0 cursor-pointer overflow-hidden rounded-[5px] border border-[var(--elora-border-strong)]">
                <input
                  type="color"
                  value={normalizeHex(seed, '#10B981')}
                  onChange={(e) => setSeed(e.target.value.toUpperCase())}
                  className="absolute inset-0 h-10 w-10 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
              <input
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value.toUpperCase())}
                className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] uppercase text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
              />
            </div>
            <button
              type="submit"
              className="elora-focus-ring h-7 rounded-[5px] bg-[var(--elora-btn-primary-bg)] text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] hover:opacity-90"
            >
              Create 50–950 Ramp
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function AddSemanticTokenPopover({
  onAdd,
}: {
  onAdd: (key: string, light: string, dark: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [lightHex, setLightHex] = useState('#F0F9FF');
  const [darkHex, setDarkHex] = useState('#0C4A6E');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    onAdd(
      keyName,
      normalizeHex(lightHex, '#F0F9FF'),
      normalizeHex(darkHex, '#0C4A6E'),
    );
    setKeyName('');
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="elora-focus-ring inline-flex h-5 items-center gap-0.5 rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 text-[10px] font-medium text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
        >
          <Plus className="h-2.5 w-2.5" />
          <span>Add</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={8}
          className="z-50 flex w-[248px] flex-col gap-2.5 rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-3 text-[var(--elora-text-primary)]"
        >
          <span className="text-[11px] font-semibold">Add Custom Color Token</span>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="flex min-w-0 flex-col gap-1">
              <span className="text-[10px] text-[var(--elora-text-muted)]">Token Name</span>
              <input
                type="text"
                autoFocus
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g. surface-highlight"
                className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
              />
            </label>

            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Light</span>
                <div className="flex items-center gap-1">
                  <label className="relative h-7 w-7 shrink-0 cursor-pointer overflow-hidden rounded-[5px] border border-[var(--elora-border-strong)]">
                    <input
                      type="color"
                      value={normalizeHex(lightHex, '#F0F9FF')}
                      onChange={(e) => setLightHex(e.target.value.toUpperCase())}
                      className="absolute inset-0 h-10 w-10 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  <input
                    type="text"
                    value={lightHex}
                    onChange={(e) => setLightHex(e.target.value.toUpperCase())}
                    className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 text-[10px] uppercase text-[var(--elora-text-primary)]"
                  />
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Dark</span>
                <div className="flex items-center gap-1">
                  <label className="relative h-7 w-7 shrink-0 cursor-pointer overflow-hidden rounded-[5px] border border-[var(--elora-border-strong)]">
                    <input
                      type="color"
                      value={normalizeHex(darkHex, '#0C4A6E')}
                      onChange={(e) => setDarkHex(e.target.value.toUpperCase())}
                      className="absolute inset-0 h-10 w-10 -translate-x-1 -translate-y-1 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  <input
                    type="text"
                    value={darkHex}
                    onChange={(e) => setDarkHex(e.target.value.toUpperCase())}
                    className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 text-[10px] uppercase text-[var(--elora-text-primary)]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="elora-focus-ring h-7 rounded-[5px] bg-[var(--elora-btn-primary-bg)] text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] hover:opacity-90"
            >
              Add Color Token
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function ContrastBadge({
  grade,
  ratio,
  apcaLc,
}: {
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
  ratio: number;
  apcaLc: number;
}) {
  const pillClass =
    grade === 'AAA'
      ? 'bg-[var(--elora-text-primary)] text-[var(--elora-bg-canvas)] border-transparent'
      : grade === 'AA'
        ? 'bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)] border-[var(--elora-border-strong)]'
        : grade === 'AA Large'
          ? 'bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] border-[var(--elora-border-subtle)]'
          : 'bg-transparent text-[var(--elora-text-muted)] border-dashed border-[var(--elora-border-strong)]';

  return (
    <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
      <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-secondary)]">
        {ratio.toFixed(2)}:1 · Lc {Math.abs(apcaLc).toFixed(0)}
      </span>
      <span
        className={`elora-mono inline-flex h-4 items-center rounded-[4px] border px-1.5 text-[9px] font-semibold uppercase tracking-wide ${pillClass}`}
      >
        {grade}
      </span>
    </div>
  );
}

export function ColorInspector() {
  const { colors, previewTheme } = useDesignSystemStore(
    useShallow((s) => ({
      colors: s.colors,
      previewTheme: s.ui.previewTheme,
    })),
  );

  const { seeds, rampOverrides, semanticOverrides } = colors;
  const customPalettes = colors.customPalettes ?? [];
  const customSemantic = colors.customSemantic ?? [];

  const updateColorSeeds = useDesignSystemStore((s) => s.updateColorSeeds);
  const setRampOverride = useDesignSystemStore((s) => s.setRampOverride);
  const setSemanticOverride = useDesignSystemStore((s) => s.setSemanticOverride);
  const addCustomPalette = useDesignSystemStore((s) => s.addCustomPalette);
  const updateCustomPaletteSeed = useDesignSystemStore((s) => s.updateCustomPaletteSeed);
  const removeCustomPalette = useDesignSystemStore((s) => s.removeCustomPalette);
  const reorderPalettes = useDesignSystemStore((s) => s.reorderPalettes);
  const resetPaletteOrder = useDesignSystemStore((s) => s.resetPaletteOrder);
  const addCustomSemanticToken = useDesignSystemStore((s) => s.addCustomSemanticToken);
  const updateCustomSemanticToken = useDesignSystemStore((s) => s.updateCustomSemanticToken);
  const removeCustomSemanticToken = useDesignSystemStore((s) => s.removeCustomSemanticToken);
  const reorderSemanticTokens = useDesignSystemStore((s) => s.reorderSemanticTokens);
  const resetSemanticOrder = useDesignSystemStore((s) => s.resetSemanticOrder);

  const [semanticMode, setSemanticMode] = useState<'light' | 'dark'>(previewTheme);
  const [rampsLocked, setRampsLocked] = useState(true);
  const [semanticLocked, setSemanticLocked] = useState(true);

  const [draggingRampId, setDraggingRampId] = useState<string | null>(null);
  const [dragOverRampId, setDragOverRampId] = useState<string | null>(null);
  const [draggingSemanticKey, setDraggingSemanticKey] = useState<string | null>(null);
  const [dragOverSemanticKey, setDragOverSemanticKey] = useState<string | null>(null);

  useEffect(() => {
    setSemanticMode(previewTheme);
  }, [previewTheme]);

  const colorSystem = useMemo(
    () => computeColorSystem(seeds, rampOverrides, semanticOverrides, customPalettes),
    [seeds, rampOverrides, semanticOverrides, customPalettes],
  );

  const activeSemantic = colorSystem.semantic[semanticMode];
  const activeAutoSemantic = colorSystem.autoSemantic[semanticMode];
  const activeSemanticOverrides = semanticOverrides[semanticMode];

  const orderedPaletteIds = useMemo(() => getOrderedPaletteIds(colors), [colors]);
  const defaultPaletteOrder = useMemo(
    () => [...BUILT_IN_COLOR_PALETTE_ROLES, ...customPalettes.map((p) => p.id)],
    [customPalettes],
  );
  const isPaletteOrderChanged = !arraysEqual(orderedPaletteIds, defaultPaletteOrder);

  const orderedSemanticKeys = useMemo(() => getOrderedSemanticKeys(colors), [colors]);
  const defaultSemanticOrder = useMemo(
    () => [...BUILT_IN_SEMANTIC_TOKEN_KEYS, ...customSemantic.map((t) => t.key)],
    [customSemantic],
  );
  const isSemanticOrderChanged = !arraysEqual(orderedSemanticKeys, defaultSemanticOrder);

  const customPaletteMap = useMemo(
    () => Object.fromEntries(customPalettes.map((p) => [p.id, p])),
    [customPalettes],
  );
  const customSemanticMap = useMemo(
    () => getCustomSemanticMap(customSemantic),
    [customSemantic],
  );

  const contrastPairs = useMemo(
    () => [
      {
        label: 'text.primary / bg.canvas',
        fg: activeSemantic.textPrimary,
        bg: activeSemantic.bgCanvas,
      },
      {
        label: 'text.secondary / bg.canvas',
        fg: activeSemantic.textSecondary,
        bg: activeSemantic.bgCanvas,
      },
      {
        label: 'text.muted / bg.surface',
        fg: activeSemantic.textMuted,
        bg: activeSemantic.bgSurface,
      },
      {
        label: 'accent.fg / accent.default',
        fg: activeSemantic.accentForeground,
        bg: activeSemantic.accentDefault,
      },
      {
        label: 'secondary.fg / secondary',
        fg: activeSemantic.secondaryForeground,
        bg: activeSemantic.secondaryDefault,
      },
      {
        label: 'accent.default / bg.canvas',
        fg: activeSemantic.accentDefault,
        bg: activeSemantic.bgCanvas,
      },
    ],
    [activeSemantic],
  );

  return (
    <div className="flex flex-col">
      {/* Brand Seed Colors + Custom Palettes */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Brand Seeds
          </h3>
          <AddPalettePopover onAdd={addCustomPalette} />
        </div>
        <SeedColorField
          label="Primary"
          value={seeds.primary}
          onChange={(primary) => updateColorSeeds({ primary })}
        />
        <SeedColorField
          label="Secondary"
          value={seeds.secondary}
          onChange={(secondary) => updateColorSeeds({ secondary })}
        />
        {seeds.accent ? (
          <SeedColorField
            label="Accent"
            value={seeds.accent}
            onChange={(accent) => updateColorSeeds({ accent })}
            onClear={() => updateColorSeeds({ accent: undefined })}
            clearTitle="Clear optional accent"
          />
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[var(--elora-text-muted)]">
              Accent (optional)
            </span>
            <button
              type="button"
              onClick={() => updateColorSeeds({ accent: '#0891B2' })}
              className="elora-focus-ring h-6 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] font-medium text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
            >
              + Add Accent
            </button>
          </div>
        )}
        {customPalettes.map((palette) => (
          <SeedColorField
            key={palette.id}
            label={palette.label}
            value={palette.seed}
            onChange={(hex) => updateCustomPaletteSeed(palette.id, hex)}
            onClear={() => removeCustomPalette(palette.id)}
            clearTitle={`Remove ${palette.label} color ramp`}
          />
        ))}
      </section>

      {/* Neutral Tint */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Neutral Tint
        </h3>
        <SegmentedControl
          ariaLabel="Neutral tint mode"
          fullWidth
          options={NEUTRAL_TINT_OPTIONS}
          value={seeds.neutralTint}
          onChange={(neutralTint) => updateColorSeeds({ neutralTint })}
        />
        {seeds.neutralTint !== 'pure' ? (
          <Slider
            label="Tint Chroma"
            value={seeds.neutralTintStrength}
            min={0}
            max={0.025}
            step={0.001}
            formatValue={(v) => v.toFixed(3)}
            onValueChange={(neutralTintStrength) =>
              updateColorSeeds({ neutralTintStrength })
            }
          />
        ) : null}
      </section>

      {/* OKLCH 50-950 Ramps (Reorderable when unlocked) */}
      <section className="flex flex-col gap-3 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            OKLCH Ramps (50–950)
          </h3>
          <div className="flex items-center gap-1">
            {isPaletteOrderChanged ? (
              <button
                type="button"
                onClick={resetPaletteOrder}
                title="Reset ramp order"
                aria-label="Reset ramp order"
                className="elora-focus-ring inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setRampsLocked((prev) => !prev)}
              aria-pressed={!rampsLocked}
              title={rampsLocked ? 'Unlock ramp reordering' : 'Lock ramp reordering'}
              aria-label={rampsLocked ? 'Unlock ramp reordering' : 'Lock ramp reordering'}
              className={`elora-focus-ring inline-flex h-5 items-center gap-1 rounded-[4px] border px-1.5 text-[10px] font-medium transition-colors ${
                rampsLocked
                  ? 'border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]'
                  : 'border-[var(--elora-border-strong)] bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
              }`}
            >
              {rampsLocked ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
            </button>
          </div>
        </div>

        {orderedPaletteIds.map((role) => {
          const ramp = colorSystem.ramps[role];
          const autoRamp = colorSystem.autoRamps[role];
          if (!ramp || !autoRamp) return null;
          const overrides = rampOverrides[role];
          const isCustom = !BUILT_IN_PALETTE_SET.has(role);
          const label = BUILT_IN_PALETTE_LABELS[role] ?? customPaletteMap[role]?.label ?? role;
          const isDragTarget = dragOverRampId === role && draggingRampId !== role;

          return (
            <div
              key={role}
              draggable={!rampsLocked}
              onDragStart={(e) => {
                if (rampsLocked) return;
                setDraggingRampId(role);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', role);
              }}
              onDragOver={(e) => {
                if (rampsLocked || !draggingRampId) return;
                e.preventDefault();
                if (dragOverRampId !== role) setDragOverRampId(role);
              }}
              onDrop={(e) => {
                if (rampsLocked || !draggingRampId) return;
                e.preventDefault();
                reorderPalettes(reorderList(orderedPaletteIds, draggingRampId, role));
                setDraggingRampId(null);
                setDragOverRampId(null);
              }}
              onDragEnd={() => {
                setDraggingRampId(null);
                setDragOverRampId(null);
              }}
              className={`flex flex-col gap-1 rounded-[5px] transition-colors ${
                isDragTarget ? 'border-t-2 border-[var(--elora-text-primary)] pt-1' : ''
              } ${draggingRampId === role ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {!rampsLocked ? (
                    <span
                      title="Drag to reorder"
                      className="cursor-grab text-[var(--elora-text-muted)] active:cursor-grabbing"
                    >
                      <GripVertical className="h-3 w-3" />
                    </span>
                  ) : null}
                  <span className="text-[11px] font-medium text-[var(--elora-text-secondary)]">
                    {label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="elora-mono text-[10px] text-[var(--elora-text-muted)]">
                    {ramp[500]}
                  </span>
                  {isCustom ? (
                    <button
                      type="button"
                      aria-label={`Remove ${label} palette`}
                      onClick={() => removeCustomPalette(role)}
                      className="elora-focus-ring inline-flex h-4 w-4 items-center justify-center rounded-[3px] text-[var(--elora-text-muted)] hover:bg-[var(--elora-bg-hover)] hover:text-[var(--elora-text-primary)]"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-11 gap-0.5">
                {RAMP_STEPS.map((step: RampStep) => {
                  const color = ramp[step];
                  const autoColor = autoRamp[step];
                  const isOverridden = Boolean(overrides?.[step]);
                  return (
                    <SwatchEditorPopover
                      key={step}
                      tokenName={`${role}.${step}`}
                      currentColor={color}
                      autoColor={autoColor}
                      isOverridden={isOverridden}
                      onOverride={(hex) => setRampOverride(role, step, hex)}
                      onReset={() => setRampOverride(role, step, null)}
                    >
                      <button
                        type="button"
                        title={`${role}-${step}: ${color}`}
                        aria-label={`Edit ${role} ${step} (${color})`}
                        style={{ backgroundColor: color }}
                        className="elora-focus-ring relative h-6 w-full cursor-pointer rounded-[3px] border border-[var(--elora-border-subtle)] transition-transform hover:z-10 hover:scale-110"
                      >
                        {isOverridden ? (
                          <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-[var(--elora-text-primary)]" />
                        ) : null}
                      </button>
                    </SwatchEditorPopover>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Contrast Audit */}
      <section className="flex flex-col gap-2 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Contrast Audit
          </h3>
          <SegmentedControl
            ariaLabel="Semantic theme mode"
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={semanticMode}
            onChange={setSemanticMode}
          />
        </div>
        <div className="flex flex-col gap-1.5 rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] p-2">
          {contrastPairs.map((pair) => {
            const report = getContrastReport(pair.fg, pair.bg);
            return (
              <div
                key={pair.label}
                className="flex items-center justify-between gap-2 text-[11px]"
              >
                <span className="elora-mono truncate text-[10px] text-[var(--elora-text-secondary)]">
                  {pair.label}
                </span>
                <ContrastBadge
                  grade={report.wcagGrade}
                  ratio={report.wcagRatio}
                  apcaLc={report.apcaLc}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Semantic Tokens (Main + Custom, Reorderable when unlocked) */}
      <section className="flex flex-col gap-1.5 px-3.5 py-3">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Color Tokens ({semanticMode})
          </h3>
          <div className="flex items-center gap-1">
            <AddSemanticTokenPopover onAdd={addCustomSemanticToken} />
            {isSemanticOrderChanged ? (
              <button
                type="button"
                onClick={resetSemanticOrder}
                title="Reset token order"
                aria-label="Reset token order"
                className="elora-focus-ring inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
              >
                <RotateCcw className="h-2.5 w-2.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSemanticLocked((prev) => !prev)}
              aria-pressed={!semanticLocked}
              title={semanticLocked ? 'Unlock token reordering' : 'Lock token reordering'}
              aria-label={semanticLocked ? 'Unlock token reordering' : 'Lock token reordering'}
              className={`elora-focus-ring inline-flex h-5 items-center gap-1 rounded-[4px] border px-1.5 text-[10px] font-medium transition-colors ${
                semanticLocked
                  ? 'border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]'
                  : 'border-[var(--elora-border-strong)] bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
              }`}
            >
              {semanticLocked ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
            </button>
          </div>
        </div>

        {orderedSemanticKeys.map((key) => {
          const isBuiltIn = BUILT_IN_SEMANTIC_SET.has(key);
          const customToken = customSemanticMap[key];
          const val = isBuiltIn
            ? activeSemantic[key as SemanticTokenKey]
            : customToken?.[semanticMode];
          if (!val) return null;

          const autoVal = isBuiltIn ? activeAutoSemantic[key as SemanticTokenKey] : undefined;
          const isOverridden = isBuiltIn
            ? Boolean(activeSemanticOverrides[key as SemanticTokenKey])
            : false;
          const label = SEMANTIC_LABELS[key] ?? key;
          const isDragTarget = dragOverSemanticKey === key && draggingSemanticKey !== key;

          return (
            <div
              key={key}
              draggable={!semanticLocked}
              onDragStart={(e) => {
                if (semanticLocked) return;
                setDraggingSemanticKey(key);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', key);
              }}
              onDragOver={(e) => {
                if (semanticLocked || !draggingSemanticKey) return;
                e.preventDefault();
                if (dragOverSemanticKey !== key) setDragOverSemanticKey(key);
              }}
              onDrop={(e) => {
                if (semanticLocked || !draggingSemanticKey) return;
                e.preventDefault();
                reorderSemanticTokens(
                  reorderList(orderedSemanticKeys, draggingSemanticKey, key),
                );
                setDraggingSemanticKey(null);
                setDragOverSemanticKey(null);
              }}
              onDragEnd={() => {
                setDraggingSemanticKey(null);
                setDragOverSemanticKey(null);
              }}
              className={`flex items-center justify-between gap-2 rounded-[5px] px-1.5 py-1 hover:bg-[var(--elora-bg-hover)] ${
                isDragTarget ? 'border-t-2 border-[var(--elora-text-primary)]' : ''
              } ${draggingSemanticKey === key ? 'opacity-50' : ''}`}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                {!semanticLocked ? (
                  <span
                    title="Drag to reorder"
                    className="shrink-0 cursor-grab text-[var(--elora-text-muted)] active:cursor-grabbing"
                  >
                    <GripVertical className="h-3 w-3" />
                  </span>
                ) : null}
                <span className="elora-mono truncate text-[11px] text-[var(--elora-text-secondary)]">
                  {label}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-muted)]">
                  {val}
                </span>
                <SwatchEditorPopover
                  tokenName={`${semanticMode}.${label}`}
                  currentColor={val}
                  autoColor={autoVal}
                  isOverridden={isOverridden}
                  onOverride={(hex) =>
                    isBuiltIn
                      ? setSemanticOverride(semanticMode, key as SemanticTokenKey, hex)
                      : updateCustomSemanticToken(key, semanticMode, hex)
                  }
                  onReset={
                    isBuiltIn
                      ? () => setSemanticOverride(semanticMode, key as SemanticTokenKey, null)
                      : undefined
                  }
                >
                  <div>
                    <ColorSwatch
                      size="sm"
                      color={val}
                      isOverridden={isOverridden}
                      label={`Edit ${label}`}
                      onClick={() => undefined}
                    />
                  </div>
                </SwatchEditorPopover>
                {!isBuiltIn ? (
                  <button
                    type="button"
                    aria-label={`Remove ${label} token`}
                    onClick={() => removeCustomSemanticToken(key)}
                    className="elora-focus-ring inline-flex h-4 w-4 items-center justify-center rounded-[3px] text-[var(--elora-text-muted)] hover:bg-[var(--elora-bg-active)] hover:text-[var(--elora-text-primary)]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
