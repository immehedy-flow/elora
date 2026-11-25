import { useEffect, useState } from 'react';

interface NumberInputProps {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  ariaLabel?: string;
}

export function NumberInput({
  label,
  value,
  min = -Infinity,
  max = Infinity,
  step = 1,
  unit,
  onChange,
  ariaLabel,
}: NumberInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
      setDraft(String(clamped));
    } else {
      setDraft(String(value));
    }
  };

  return (
    <label className="flex flex-col gap-1">
      {label ? (
        <span className="text-[11px] font-medium text-[var(--elora-text-secondary)]">
          {label}
        </span>
      ) : null}
      <div className="flex h-7 items-center rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 transition-colors focus-within:border-[var(--elora-border-strong)] focus-within:bg-[var(--elora-bg-input-focus)]">
        <input
          type="number"
          aria-label={ariaLabel ?? label}
          value={draft}
          min={Number.isFinite(min) ? min : undefined}
          max={Number.isFinite(max) ? max : undefined}
          step={step}
          onChange={(e) => {
            const next = e.target.value;
            setDraft(next);
            const parsed = Number(next);
            if (next !== '' && Number.isFinite(parsed)) {
              const clamped = Math.min(max, Math.max(min, parsed));
              onChange(clamped);
            }
          }}
          onBlur={() => commit(draft)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commit(draft);
              e.currentTarget.blur();
            }
          }}
          className="elora-mono elora-tabular w-full bg-transparent text-[12px] text-[var(--elora-text-primary)] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {unit ? (
          <span className="elora-mono ml-1 select-none text-[10px] text-[var(--elora-text-muted)]">
            {unit}
          </span>
        ) : null}
      </div>
    </label>
  );
}
