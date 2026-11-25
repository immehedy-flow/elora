import { Check } from 'lucide-react';
import { ColorSwatch } from '@/components/ui/ColorSwatch';
import { BRAND_PRESETS } from '@/data/presets';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

export function PresetsPanel() {
  const currentName = useDesignSystemStore((s) => s.meta.name);
  const currentPrimary = useDesignSystemStore((s) => s.colors.seeds.primary);
  const loadDesignSystem = useDesignSystemStore((s) => s.loadDesignSystem);

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-[var(--elora-text-muted)]">
          Starter Brand Systems
        </h3>
        <span className="elora-mono text-[10px] text-[var(--elora-text-muted)]">
          {BRAND_PRESETS.length} presets
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {BRAND_PRESETS.map((preset) => {
          const isActive =
            currentName === preset.data.meta.name &&
            currentPrimary === preset.data.colors.seeds.primary;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadDesignSystem(structuredClone(preset.data))}
              className={`elora-focus-ring flex flex-col gap-2 rounded-[8px] border p-3 text-left transition-colors ${
                isActive
                  ? 'border-[var(--elora-border-strong)] bg-[var(--elora-bg-active)]'
                  : 'border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] hover:border-[var(--elora-border-strong)] hover:bg-[var(--elora-bg-hover)]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--elora-text-primary)]">
                  {preset.name}
                </span>
                <div className="flex items-center gap-1.5">
                  <ColorSwatch size="xs" color={preset.data.colors.seeds.primary} />
                  <ColorSwatch size="xs" color={preset.data.colors.seeds.secondary} />
                  {preset.data.colors.seeds.accent ? (
                    <ColorSwatch size="xs" color={preset.data.colors.seeds.accent} />
                  ) : null}
                  {isActive ? (
                    <Check className="ml-1 h-3.5 w-3.5 text-[var(--elora-text-primary)]" />
                  ) : null}
                </div>
              </div>
              <p className="text-[11px] leading-snug text-[var(--elora-text-secondary)]">
                {preset.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-muted)]">
                  {preset.data.typography.roles.h1?.fontFamily} / {preset.data.typography.roles.body?.fontFamily}
                </span>
                <span className="elora-mono rounded-[4px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-panel)] px-1.5 py-0.5 text-[10px] text-[var(--elora-text-muted)]">
                  {preset.data.radius.baseRadius}px radius
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
