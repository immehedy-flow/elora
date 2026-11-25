import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  options: readonly SelectOption[];
  onValueChange: (value: string) => void;
  ariaLabel?: string;
}

export function Select({
  label,
  value,
  options,
  onValueChange,
  ariaLabel,
}: SelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {label ? (
        <span className="truncate text-[11px] font-medium text-[var(--elora-text-secondary)]">
          {label}
        </span>
      ) : null}
      <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
        <SelectPrimitive.Trigger
          aria-label={ariaLabel ?? label}
          className="elora-focus-ring flex h-7 w-full min-w-0 items-center justify-between gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--elora-border-subtle)] bg-[var(--elora-bg-surface)] px-2 text-[11px] font-medium text-[var(--elora-text-primary)] transition-colors hover:border-[var(--elora-border-strong)] focus:border-[var(--elora-border-strong)] focus:bg-[var(--elora-bg-input-focus)] data-[state=open]:border-[var(--elora-border-strong)] data-[state=open]:bg-[var(--elora-bg-input-focus)]"
        >
          <span className="min-w-0 flex-1 truncate text-left">
            <SelectPrimitive.Value />
          </span>
          <SelectPrimitive.Icon className="shrink-0">
            <ChevronDown className="h-3.5 w-3.5 text-[var(--elora-text-secondary)]" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="elora-scroll z-50 max-h-[240px] min-w-[var(--radix-select-trigger-width)] overflow-y-auto rounded-[8px] border border-[var(--elora-border-strong)] bg-[var(--elora-bg-panel)] p-1 text-[var(--elora-text-primary)]"
          >
            <SelectPrimitive.Viewport>
              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  className="flex cursor-pointer select-none items-center justify-between gap-2 whitespace-nowrap rounded-[5px] px-2 py-1.5 text-[11px] text-[var(--elora-text-primary)] outline-none data-[highlighted]:bg-[var(--elora-bg-hover)]"
                >
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="h-3 w-3 shrink-0 text-[var(--elora-text-primary)]" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}
