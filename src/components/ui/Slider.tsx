import * as SliderPrimitive from '@radix-ui/react-slider';

interface SliderProps {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue?: (value: number) => string;
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  ariaLabel?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  formatValue,
  onValueChange,
  onValueCommit,
  ariaLabel,
}: SliderProps) {
  const displayValue = formatValue ? formatValue(value) : `${value}${unit}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[var(--elora-text-secondary)]">
            {label}
          </span>
          <span className="elora-mono elora-tabular text-[11px] text-[var(--elora-text-primary)]">
            {displayValue}
          </span>
        </div>
      ) : null}
      <SliderPrimitive.Root
        className="relative flex h-4 w-full touch-none select-none items-center"
        value={[value]}
        min={min}
        max={max}
        step={step}
        aria-label={ariaLabel ?? label}
        onValueChange={([next]) => {
          if (next !== undefined) {
            onValueChange(next);
          }
        }}
        onValueCommit={([next]) => {
          if (next !== undefined && onValueCommit) {
            onValueCommit(next);
          }
        }}
      >
        <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-[var(--elora-bg-active)]">
          <SliderPrimitive.Range className="absolute h-full bg-[var(--elora-text-primary)]" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="elora-focus-ring block h-3 w-3 rounded-full border border-[var(--elora-border-strong)] bg-[var(--elora-text-primary)] transition-transform hover:scale-110 focus-visible:outline-none" />
      </SliderPrimitive.Root>
    </div>
  );
}
