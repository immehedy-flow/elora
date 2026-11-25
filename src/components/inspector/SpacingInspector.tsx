import * as Popover from '@radix-ui/react-popover';
import { Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import { BUILT_IN_SPACING_SET, computeSpacingSystem } from '@/engines/spacing-engine';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

const QUICK_SPACING_STEPS: ReadonlyArray<{ key: string; multiplier: number }> = [
  { key: '4xs', multiplier: 0.5 },
  { key: '4xl', multiplier: 32 },
  { key: '5xl', multiplier: 48 },
  { key: 'section', multiplier: 64 },
];

function AddSpacingStepPopover({
  existingKeys,
  onAdd,
}: {
  existingKeys: Set<string>;
  onAdd: (key: string, multiplier: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [stepName, setStepName] = useState('');
  const [multiplier, setMultiplier] = useState('32');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mult = Number(multiplier);
    if (!stepName.trim() || !Number.isFinite(mult) || mult <= 0) return;
    onAdd(stepName, mult);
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
          <span>Add step</span>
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
            <span className="text-[11px] font-semibold">Add Spacing Step</span>
            <span className="elora-mono text-[10px] text-[var(--elora-text-muted)]">
              base × mult
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {QUICK_SPACING_STEPS.filter((q) => !existingKeys.has(q.key)).map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => {
                  onAdd(q.key, q.multiplier);
                  setOpen(false);
                }}
                className="elora-mono elora-focus-ring rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-secondary)] hover:border-[var(--elora-border-strong)] hover:text-[var(--elora-text-primary)]"
              >
                +{q.key} ({q.multiplier}×)
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <div className="grid grid-cols-[minmax(0,1fr)_76px] gap-1.5">
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Token Name</span>
                <input
                  type="text"
                  value={stepName}
                  onChange={(e) => setStepName(e.target.value)}
                  placeholder="4xl"
                  className="elora-mono elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-[10px] text-[var(--elora-text-muted)]">Multiplier</span>
                <input
                  type="number"
                  step={0.5}
                  min={0.25}
                  max={128}
                  value={multiplier}
                  onChange={(e) => setMultiplier(e.target.value)}
                  className="elora-mono elora-tabular elora-focus-ring h-7 w-full min-w-0 rounded-[5px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="elora-focus-ring h-7 rounded-[5px] bg-[var(--elora-btn-primary-bg)] text-[11px] font-semibold text-[var(--elora-btn-primary-fg)] hover:opacity-90"
            >
              Add Spacing Step
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function SpacingInspector() {
  const spacing = useDesignSystemStore((s) => s.spacing);
  const minViewport = useDesignSystemStore((s) => s.typography.minViewport);
  const maxViewport = useDesignSystemStore((s) => s.typography.maxViewport);
  const updateSpacingConfig = useDesignSystemStore((s) => s.updateSpacingConfig);
  const updateSpacingStep = useDesignSystemStore((s) => s.updateSpacingStep);
  const addSpacingStep = useDesignSystemStore((s) => s.addSpacingStep);
  const removeSpacingStep = useDesignSystemStore((s) => s.removeSpacingStep);

  const computed = useMemo(
    () => computeSpacingSystem(spacing, minViewport, maxViewport, 'vw'),
    [spacing, minViewport, maxViewport],
  );

  const existingKeys = useMemo(
    () => new Set(computed.orderedKeys),
    [computed.orderedKeys],
  );

  const maxStepPx = useMemo(
    () =>
      Math.max(
        1,
        ...computed.orderedKeys.map((k) => computed.steps[k]?.maxPx ?? 0),
      ),
    [computed],
  );

  return (
    <div className="flex flex-col">
      {/* Base Unit & Fluid Factor */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Base Grid & Fluidity
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <NumberInput
            label="Base Min"
            value={spacing.baseUnitMin}
            min={2}
            max={12}
            step={0.5}
            unit="px"
            onChange={(baseUnitMin) => updateSpacingConfig({ baseUnitMin })}
          />
          <NumberInput
            label="Base Max"
            value={spacing.baseUnitMax}
            min={2}
            max={12}
            step={0.5}
            unit="px"
            onChange={(baseUnitMax) => updateSpacingConfig({ baseUnitMax })}
          />
        </div>

        <Slider
          label="Fluid Scale Factor"
          value={spacing.fluidScaleFactor}
          min={1.0}
          max={1.75}
          step={0.05}
          formatValue={(v) => `${v.toFixed(2)}×`}
          onValueChange={(fluidScaleFactor) =>
            updateSpacingConfig({ fluidScaleFactor })
          }
        />
      </section>

      {/* Proportional Step Multipliers */}
      <section className="flex flex-col gap-2 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Spacing Scale
          </h3>
          <AddSpacingStepPopover
            existingKeys={existingKeys}
            onAdd={addSpacingStep}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          {computed.orderedKeys.map((key) => {
            const step = computed.steps[key];
            if (!step) return null;
            const isCustom = !BUILT_IN_SPACING_SET.has(key);
            const barWidthPct = Math.min(100, (step.maxPx / maxStepPx) * 100);
            return (
              <div
                key={key}
                className="flex flex-col gap-1 rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 py-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="elora-mono truncate text-[11px] font-semibold text-[var(--elora-text-primary)]">
                    --space-{key}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-secondary)]">
                      {step.minPx}px → {step.maxPx}px
                    </span>
                    <input
                      type="number"
                      aria-label={`${key} multiplier`}
                      value={spacing.steps[key] ?? 1}
                      min={0.25}
                      max={128}
                      step={0.5}
                      onChange={(e) => {
                        const parsed = Number(e.target.value);
                        if (Number.isFinite(parsed) && parsed >= 0.25) {
                          updateSpacingStep(key, parsed);
                        }
                      }}
                      className="elora-mono elora-tabular elora-focus-ring h-5 w-11 rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-1 text-right text-[10px] text-[var(--elora-text-primary)] transition-colors focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    {isCustom ? (
                      <button
                        type="button"
                        aria-label={`Remove ${key} spacing step`}
                        onClick={() => removeSpacingStep(key)}
                        className="elora-focus-ring inline-flex h-4 w-4 items-center justify-center rounded-[3px] text-[var(--elora-text-muted)] hover:bg-[var(--elora-bg-hover)] hover:text-[var(--elora-text-primary)]"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--elora-bg-active)]">
                  <div
                    style={{ width: `${barWidthPct}%` }}
                    className="h-full rounded-full bg-[var(--elora-text-secondary)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fluid Layout Pairs */}
      <section className="flex flex-col gap-1.5 px-3.5 py-3">
        <h3 className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Fluid Layout Pairs
        </h3>
        {(['s-m', 'm-l', 'l-2xl'] as const).map((pairKey) => {
          const pair = computed.pairs[pairKey];
          return (
            <div
              key={pairKey}
              className="flex flex-col gap-0.5 rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 py-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="elora-mono text-[11px] font-semibold text-[var(--elora-text-primary)]">
                  --space-{pairKey}
                </span>
                <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-secondary)]">
                  {pair.minPx}px → {pair.maxPx}px
                </span>
              </div>
              <span className="elora-mono elora-tabular truncate text-[10px] text-[var(--elora-text-muted)]">
                {pair.clamp}
              </span>
            </div>
          );
        })}
      </section>
    </div>
  );
}
