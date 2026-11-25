import { useMemo } from 'react';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';
import { computeRadiusSystem, RADIUS_SCALE_KEYS } from '@/engines/radius-engine';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';
import type { RadiusComponentMap, RadiusPreset } from '@/types/design-system';

const PRESET_LIST: ReadonlyArray<{ id: Exclude<RadiusPreset, 'custom'>; label: string; desc: string }> = [
  { id: 'sharp', label: 'Sharp', desc: '0px' },
  { id: 'technical', label: 'Technical', desc: '4px' },
  { id: 'balanced', label: 'Balanced', desc: '8px' },
  { id: 'soft', label: 'Soft', desc: '14px' },
  { id: 'pill', label: 'Pill', desc: '20px+' },
];

const COMPONENT_TOKENS: ReadonlyArray<{
  key: keyof RadiusComponentMap;
  label: string;
  choices: readonly string[];
}> = [
  { key: 'button', label: 'Button', choices: ['none', 'xs', 'sm', 'md', 'lg', 'full'] },
  { key: 'input', label: 'Input', choices: ['none', 'xs', 'sm', 'md', 'lg', 'full'] },
  { key: 'card', label: 'Card', choices: ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] },
  { key: 'badge', label: 'Badge', choices: ['none', 'xs', 'sm', 'md', 'full'] },
  { key: 'modal', label: 'Modal', choices: ['none', 'sm', 'md', 'lg', 'xl', '2xl'] },
];

export function RadiusInspector() {
  const radius = useDesignSystemStore((s) => s.radius);
  const setRadiusPreset = useDesignSystemStore((s) => s.setRadiusPreset);
  const updateRadiusConfig = useDesignSystemStore((s) => s.updateRadiusConfig);
  const updateRadiusComponent = useDesignSystemStore((s) => s.updateRadiusComponent);

  const computed = useMemo(() => computeRadiusSystem(radius), [radius]);

  return (
    <div className="flex flex-col">
      {/* Presets */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
            Radius Preset
          </h3>
          {radius.preset === 'custom' ? (
            <span className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-1.5 py-0.5 text-[9px] uppercase text-[var(--elora-text-secondary)]">
              Custom
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {PRESET_LIST.map((preset) => {
            const active = radius.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setRadiusPreset(preset.id)}
                className={`elora-focus-ring flex flex-col items-start rounded-[6px] border px-2 py-1.5 text-left transition-colors ${
                  active
                    ? 'border-[var(--elora-border-strong)] bg-[var(--elora-bg-active)] text-[var(--elora-text-primary)]'
                    : 'border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] text-[var(--elora-text-secondary)] hover:text-[var(--elora-text-primary)]'
                }`}
              >
                <span className="text-[11px] font-medium">{preset.label}</span>
                <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-muted)]">
                  {preset.desc}
                </span>
              </button>
            );
          })}
        </div>

        <Slider
          label="Base Radius"
          value={radius.baseRadius}
          min={0}
          max={24}
          step={1}
          unit="px"
          onValueChange={(baseRadius) =>
            updateRadiusConfig({ preset: 'custom', baseRadius })
          }
        />
      </section>

      {/* Component Mappings */}
      <section className="flex flex-col gap-2.5 border-b border-[var(--elora-border-subtle)] px-3.5 py-3">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Component Mapping
        </h3>
        {COMPONENT_TOKENS.map(({ key, label, choices }) => {
          const currentChoice = radius.componentMap[key];
          const resolvedPx = computed.components[key];
          return (
            <div key={key} className="grid grid-cols-[1fr_116px] items-center gap-2">
              <div className="flex items-center gap-2">
                <div
                  style={{ borderRadius: resolvedPx }}
                  className="h-5 w-5 shrink-0 border border-[var(--elora-border-strong)] bg-[var(--elora-bg-surface)]"
                />
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium text-[var(--elora-text-primary)]">
                    {label}
                  </span>
                  <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-muted)]">
                    {resolvedPx}
                  </span>
                </div>
              </div>

              <Select
                ariaLabel={`${label} radius token`}
                value={currentChoice}
                options={choices.map((c) => ({
                  value: c,
                  label: `${c} (${computed.scale[c as keyof typeof computed.scale]})`,
                }))}
                onValueChange={(val) =>
                  updateRadiusComponent(
                    key,
                    val as RadiusComponentMap[typeof key],
                  )
                }
              />
            </div>
          );
        })}
      </section>

      {/* Derived Scale */}
      <section className="flex flex-col gap-1.5 px-3.5 py-3">
        <h3 className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Derived Scale
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {RADIUS_SCALE_KEYS.map((key) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2">
                <span
                  style={{ borderRadius: computed.scale[key] }}
                  className="h-4 w-4 border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)]"
                />
                <span className="elora-mono text-[11px] text-[var(--elora-text-secondary)]">
                  {key}
                </span>
              </div>
              <span className="elora-mono elora-tabular text-[10px] text-[var(--elora-text-primary)]">
                {computed.scale[key]}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
