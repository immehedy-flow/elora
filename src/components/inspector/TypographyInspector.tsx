import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';
import {
  BUILT_IN_TYPE_SCALE_KEYS,
  computeTypographyScale,
  getAllTypeScaleSteps,
  getTypographyRoleKeys,
  GOOGLE_FONTS,
  TYPE_SCALE_RATIO_PRESETS,
  type FontCategory,
} from '@/engines/typography-engine';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import { BUILT_IN_TYPE_ROLE_KEYS, type TypeRoleConfig } from '@/types/design-system';

const ROLE_DISPLAY_NAMES: Record<string, string> = {
  h1: 'H1',
  h2: 'H2',
  h3: 'H3',
  h4: 'H4',
  h5: 'H5',
  h6: 'H6',
  subtitle: 'Subtitle',
  body: 'Body',
  eyebrow: 'Eyebrow',
  button: 'Button',
  mono: 'Mono',
};

const BUILT_IN_ROLE_SET: ReadonlySet<string> = new Set(BUILT_IN_TYPE_ROLE_KEYS);

const CATEGORY_OPTIONS: ReadonlyArray<{ value: 'all' | FontCategory; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'sans-serif', label: 'Sans' },
  { value: 'serif', label: 'Serif' },
  { value: 'display', label: 'Display' },
  { value: 'monospace', label: 'Mono' },
];

const QUICK_SCALE_STEPS: ReadonlyArray<{ key: string; exponent: number }> = [
  { key: '2xs', exponent: -1.5 },
  { key: '5xl', exponent: 6 },
  { key: '6xl', exponent: 7 },
  { key: '7xl', exponent: 8 },
];

function FontFamilyPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (family: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FontCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOOGLE_FONTS.filter((font) => {
      if (category !== 'all' && font.category !== category) return false;
      if (!q) return true;
      return font.family.toLowerCase().includes(q);
    }).slice(0, 60);
  }, [query, category]);

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] font-medium text-[var(--elora-text-secondary)]">
        Font Family
      </span>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            aria-label="Choose Google Font"
            className="elora-focus-ring flex h-7 w-full min-w-0 items-center justify-between gap-2 whitespace-nowrap rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] font-medium text-[var(--elora-text-primary)] transition-colors hover:border-[var(--elora-border-strong)] focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)] data-[state=open]:border-[var(--elora-border-strong)] data-[state=open]:bg-[var(--elora-bg-input-focus)]"
          >
            <span className="min-w-0 flex-1 truncate text-left">{value}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--elora-text-secondary)]" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side="right"
            align="start"
            sideOffset={8}
            className="z-50 flex w-[276px] flex-col gap-2 rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-2.5 text-[var(--elora-text-primary)]"
          >
            <div className="flex items-center gap-1.5 rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 transition-colors focus-within:border-[var(--elora-border-strong)] focus-within:bg-[var(--elora-bg-input-focus)]">
              <Search className="h-3.5 w-3.5 text-[var(--elora-text-muted)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Google Fonts..."
                className="h-7 w-full bg-transparent text-[11px] text-[var(--elora-text-primary)] outline-none placeholder:text-[var(--elora-text-muted)]"
              />
            </div>

            <SegmentedControl
              ariaLabel="Font category"
              fullWidth
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={setCategory}
            />

            <div className="elora-scroll flex max-h-[220px] flex-col gap-0.5 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-[var(--elora-text-muted)]">
                  No matching fonts
                </p>
              ) : (
                filtered.map((font) => {
                  const selected = font.family === value;
                  return (
                    <button
                      key={`${font.family}-${font.category}`}
                      type="button"
                      onClick={() => {
                        onChange(font.family);
                        setOpen(false);
                      }}
                      className={`elora-focus-ring flex items-center justify-between rounded-[5px] px-2 py-1.5 text-left text-[11px] transition-colors ${
                        selected
                          ? 'bg-[var(--elora-bg-active)] font-semibold text-[var(--elora-text-primary)]'
                          : 'text-[var(--elora-text-primary)] hover:bg-[var(--elora-bg-hover)]'
                      }`}
                    >
                      <span className="truncate">{font.family}</span>
                      <span className="elora-mono text-[9px] uppercase text-[var(--elora-text-muted)]">
                        {font.category.replace('-serif', '')}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

function AddScaleStepPopover({
  existingKeys,
  onAdd,
  triggerLabel = '+ Add step',
}: {
  existingKeys: Set<string>;
  onAdd: (key: string, exponent: number) => void;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [stepName, setStepName] = useState('');
  const [exponent, setExponent] = useState('6');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const exp = Number(exponent);
    if (!stepName.trim() || !Number.isFinite(exp)) return;
    onAdd(stepName, exp);
    setStepName('');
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
          <span>{triggerLabel.replace(/^\+\s*/, '')}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={8}
          className="z-50 flex w-[236px] flex-col gap-2.5 rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-3 text-[var(--elora-text-primary)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold">Add Scale Step</span>
            <span className="elora-mono text-[10px] text-[var(--elora-text-muted)]">
              base × ratio^exp
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {QUICK_SCALE_STEPS.filter((q) => !existingKeys.has(q.key)).map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => {
                  onAdd(q.key, q.exponent);
                  setOpen(false);
                }}
                className="elora-mono elora-focus-ring rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
              >
                +{q.key} ({q.exponent})
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-1.5">
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Token Name</span>
                <input
                  type="text"
                  value={stepName}
                  onChange={(e) => setStepName(e.target.value)}
                  placeholder="5xl"
                  className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Exp</span>
                <input
                  type="number"
                  step={0.5}
                  min={-4}
                  max={12}
                  value={exponent}
                  onChange={(e) => setExponent(e.target.value)}
                  className="elora-mono elora-tabular elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="elora-focus-ring h-7 rounded-[5px] bg-[var(--elora-btn-primary-bg)] text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] hover:opacity-90"
            >
              Add Scale Step
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function AddTypeRolePopover({
  onAdd,
}: {
  onAdd: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [roleName, setRoleName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    onAdd(roleName);
    setRoleName('');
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
          <span>Role</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={8}
          className="z-50 flex w-[220px] flex-col gap-2 rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-3 text-[var(--elora-text-primary)]"
        >
          <span className="text-[11px] font-semibold">Add Custom Type Role</span>
          <div className="flex flex-wrap gap-1">
            {['display', 'caption', 'lead', 'quote'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onAdd(preset);
                  setOpen(false);
                }}
                className="elora-mono elora-focus-ring rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]"
              >
                +{preset}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-1.5">
            <input
              type="text"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="e.g. overline"
              className="elora-mono elora-focus-ring h-7 min-w-0 flex-1 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)]"
            />
            <button
              type="submit"
              className="elora-focus-ring h-7 rounded-[5px] bg-[var(--elora-btn-primary-bg)] px-2.5 text-[11px] font-semibold text-[var(--elora-btn-primary-fg)]"
            >
              Add
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function TypographyInspector() {
  const typography = useDesignSystemStore((s) => s.typography);
  const updateTypographyConfig = useDesignSystemStore((s) => s.updateTypographyConfig);
  const updateTypeRole = useDesignSystemStore((s) => s.updateTypeRole);
  const addTypeRole = useDesignSystemStore((s) => s.addTypeRole);
  const removeTypeRole = useDesignSystemStore((s) => s.removeTypeRole);
  const addTypographyScaleStep = useDesignSystemStore((s) => s.addTypographyScaleStep);
  const removeTypographyScaleStep = useDesignSystemStore((s) => s.removeTypographyScaleStep);

  const [selectedRole, setSelectedRole] = useState<string>('h1');

  const roleKeys = useMemo(
    () => getTypographyRoleKeys(typography.roles),
    [typography.roles],
  );
  const activeRoleKey = typography.roles[selectedRole] ? selectedRole : (roleKeys[0] ?? 'h1');
  const roleConfig = typography.roles[activeRoleKey] ?? typography.roles.h1!;

  const fontMeta = useMemo(
    () => GOOGLE_FONTS.find((f) => f.family === roleConfig.fontFamily),
    [roleConfig.fontFamily],
  );

  const weightOptions = useMemo(() => {
    const weights = fontMeta?.weights ?? [400, 500, 600, 700];
    return weights.map((w) => ({ value: String(w), label: String(w) }));
  }, [fontMeta]);

  const allSteps = useMemo(() => getAllTypeScaleSteps(typography), [typography]);
  const existingStepKeys = useMemo(() => new Set(allSteps.map((s) => s.key)), [allSteps]);

  const scalePreview = useMemo(
    () => computeTypographyScale(typography, 'vw'),
    [typography],
  );

  const ratioOptions = useMemo(
    () =>
      TYPE_SCALE_RATIO_PRESETS.map((p) => ({
        value: String(p.value),
        label: p.label,
      })),
    [],
  );

  const stepOptions = useMemo(
    () =>
      allSteps.map((s) => {
        const preview = scalePreview[s.key];
        const minStr = preview ? Math.round(preview.minPx) : '';
        const maxStr = preview ? Math.round(preview.maxPx) : '';
        return {
          value: s.key,
          label: `${s.key} (${minStr}–${maxStr}px)`,
        };
      }),
    [allSteps, scalePreview],
  );

  const handleFontChange = (family: string) => {
    const nextMeta = GOOGLE_FONTS.find((f) => f.family === family);
    const availableWeights = nextMeta?.weights ?? [400];
    const nextWeight = availableWeights.includes(roleConfig.weight)
      ? roleConfig.weight
      : (availableWeights[Math.floor(availableWeights.length / 2)] ?? 400);
    updateTypeRole(activeRoleKey, { fontFamily: family, weight: nextWeight });
  };

  return (
    <div className="flex flex-col">
      {/* Fluid Viewport & Base Size */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Fluid Scale Bounds
        </h3>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
          <NumberInput
            label="Min Viewport"
            value={typography.minViewport}
            min={240}
            max={960}
            step={5}
            unit="px"
            onChange={(minViewport) => updateTypographyConfig({ minViewport })}
          />
          <NumberInput
            label="Max Viewport"
            value={typography.maxViewport}
            min={768}
            max={2560}
            step={10}
            unit="px"
            onChange={(maxViewport) => updateTypographyConfig({ maxViewport })}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
          <NumberInput
            label="Base Min"
            value={typography.baseSizeMin}
            min={11}
            max={24}
            step={0.5}
            unit="px"
            onChange={(baseSizeMin) => updateTypographyConfig({ baseSizeMin })}
          />
          <NumberInput
            label="Base Max"
            value={typography.baseSizeMax}
            min={12}
            max={32}
            step={0.5}
            unit="px"
            onChange={(baseSizeMax) => updateTypographyConfig({ baseSizeMax })}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
          <Select
            label="Min Ratio"
            value={String(typography.scaleRatioMin)}
            options={ratioOptions}
            onValueChange={(v) => updateTypographyConfig({ scaleRatioMin: Number(v) })}
          />
          <Select
            label="Max Ratio"
            value={String(typography.scaleRatioMax)}
            options={ratioOptions}
            onValueChange={(v) => updateTypographyConfig({ scaleRatioMax: Number(v) })}
          />
        </div>
      </section>

      {/* Role Selector */}
      <section className="flex flex-col gap-3 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Type Roles
          </h3>
          <AddTypeRolePopover
            onAdd={(key) => {
              addTypeRole(key);
              const slug = key.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '');
              if (slug) setSelectedRole(slug);
            }}
          />
        </div>

        <div className="grid grid-cols-3 gap-1">
          {roleKeys.map((key) => {
            const active = activeRoleKey === key;
            const isCustom = !BUILT_IN_ROLE_SET.has(key);
            const label = ROLE_DISPLAY_NAMES[key] ?? key;
            return (
              <div key={key} className="group relative flex">
                <button
                  type="button"
                  onClick={() => setSelectedRole(key)}
                  className={`elora-focus-ring h-6 w-full truncate rounded-[5px] border px-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--elora-border-strong)] bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
                      : 'border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]'
                  }`}
                >
                  {label}
                </button>
                {isCustom ? (
                  <button
                    type="button"
                    aria-label={`Remove ${key} role`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTypeRole(key);
                      if (activeRoleKey === key) setSelectedRole('h1');
                    }}
                    className="absolute -right-1 -top-1 hidden h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] text-[var(--elora-text-secondary)] group-hover:flex hover:text-[var(--elora-text-primary)]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] p-2.5">
          <FontFamilyPicker
            value={roleConfig.fontFamily}
            onChange={handleFontChange}
          />

          <div className="grid grid-cols-[76px_minmax(0,1fr)] items-end gap-2">
            <Select
              label="Weight"
              value={String(
                weightOptions.some((o) => o.value === String(roleConfig.weight))
                  ? roleConfig.weight
                  : weightOptions[0]?.value ?? '400',
              )}
              options={weightOptions}
              onValueChange={(v) => updateTypeRole(activeRoleKey, { weight: Number(v) })}
            />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[11px] font-medium text-[var(--elora-text-secondary)]">
                  Scale Step
                </span>
                <AddScaleStepPopover
                  existingKeys={existingStepKeys}
                  triggerLabel="+ Step"
                  onAdd={(stepKey, exp) => {
                    addTypographyScaleStep(stepKey, exp);
                    const slug = stepKey.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '');
                    if (slug && !BUILT_IN_TYPE_SCALE_KEYS.has(slug)) {
                      updateTypeRole(activeRoleKey, { scaleStep: slug });
                    }
                  }}
                />
              </div>
              <Select
                ariaLabel="Scale Step"
                value={existingStepKeys.has(roleConfig.scaleStep) ? roleConfig.scaleStep : 'base'}
                options={stepOptions}
                onValueChange={(v) => updateTypeRole(activeRoleKey, { scaleStep: v })}
              />
            </div>
          </div>

          <Slider
            label="Line Height"
            value={roleConfig.lineHeight}
            min={0.9}
            max={2.0}
            step={0.02}
            formatValue={(v) => v.toFixed(2)}
            onValueChange={(lineHeight) => updateTypeRole(activeRoleKey, { lineHeight })}
          />

          <Slider
            label="Letter Spacing"
            value={roleConfig.letterSpacing}
            min={-0.06}
            max={0.2}
            step={0.005}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}em`}
            onValueChange={(letterSpacing) =>
              updateTypeRole(activeRoleKey, { letterSpacing })
            }
          />

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-[var(--elora-text-secondary)]">
              Text Transform
            </span>
            <SegmentedControl
              ariaLabel="Text transform"
              fullWidth
              value={roleConfig.textTransform}
              options={[
                { value: 'none', label: 'None' },
                { value: 'uppercase', label: 'Upper' },
                { value: 'capitalize', label: 'Title' },
              ]}
              onChange={(textTransform: TypeRoleConfig['textTransform']) =>
                updateTypeRole(activeRoleKey, { textTransform })
              }
            />
          </div>
        </div>
      </section>

      {/* Computed Fluid Scale Readout */}
      <section className="flex flex-col gap-1.5 px-3.5 py-3">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Computed Fluid Scale
          </h3>
          <AddScaleStepPopover
            existingKeys={existingStepKeys}
            triggerLabel="+ Add step"
            onAdd={(stepKey, exp) => addTypographyScaleStep(stepKey, exp)}
          />
        </div>
        {allSteps
          .slice()
          .reverse()
          .map(({ key, isCustom }) => {
            const step = scalePreview[key];
            if (!step) return null;
            return (
              <div
                key={key}
                className="flex flex-col gap-0.5 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 py-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="elora-mono text-[11px] font-semibold text-[var(--elora-text-primary)]">
                    --text-{key}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-secondary)]">
                      {step.minPx}px → {step.maxPx}px
                    </span>
                    {isCustom ? (
                      <button
                        type="button"
                        aria-label={`Remove ${key} scale step`}
                        onClick={() => removeTypographyScaleStep(key)}
                        className="elora-focus-ring inline-flex h-4 w-4 items-center justify-center rounded-[3px] text-[var(--elora-text-muted)] hover:bg-[var(--elora-bg-hover)] hover:text-[var(--elora-text-primary)]"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
                <span className="elora-mono elora-tabular truncate text-[10px] text-[var(--elora-text-muted)]">
                  {step.clamp}
                </span>
              </div>
            );
          })}
      </section>
    </div>
  );
}
