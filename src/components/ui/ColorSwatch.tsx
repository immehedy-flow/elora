interface ColorSwatchProps {
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isOverridden?: boolean;
  label?: string;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<NonNullable<ColorSwatchProps['size']>, string> = {
  xs: 'h-4 w-4 rounded-[4px]',
  sm: 'h-5 w-5 rounded-[5px]',
  md: 'h-7 w-7 rounded-[6px]',
  lg: 'h-8 w-full rounded-[6px]',
};

export function ColorSwatch({
  color,
  size = 'md',
  isOverridden = false,
  label,
  onClick,
}: ColorSwatchProps) {
  const sharedClass = `${SIZE_CLASSES[size]} relative shrink-0 border border-[var(--elora-border-strong)] transition-transform`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label ?? `Color ${color}`}
        title={label ?? color}
        style={{ backgroundColor: color }}
        className={`${sharedClass} elora-focus-ring cursor-pointer hover:scale-[1.03]`}
      >
        {isOverridden ? (
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full border border-[var(--elora-bg-canvas)] bg-[var(--elora-text-primary)]"
          />
        ) : null}
      </button>
    );
  }

  return (
    <span
      aria-label={label}
      style={{ backgroundColor: color }}
      className={`${sharedClass} inline-block`}
    />
  );
}
