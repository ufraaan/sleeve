import { useLayoutEffect, useRef, useState } from 'react';

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fullWidth = false,
}: SegmentedControlProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [thumb, setThumb] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const measure = () => {
      const idx = options.findIndex((o) => o.id === value);
      const btn = itemRefs.current[idx];
      if (!btn) return;
      setThumb((prev) => ({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: prev.ready || btn.offsetWidth > 0,
      }));
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [value, options]);

  const paddingClass = size === 'sm' ? 'p-0.5 rounded-lg' : 'p-1 rounded-xl';
  const btnSizeClass =
    size === 'sm'
      ? 'px-2 py-1 text-[11px] rounded-md'
      : 'px-3 py-1.5 text-xs rounded-lg';
  const thumbRadius = size === 'sm' ? 'rounded-md' : 'rounded-lg';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative items-center bg-black/[0.045] dark:bg-white/[0.06] ${paddingClass} ${
        fullWidth ? 'flex w-full' : 'inline-flex'
      }`}
    >
      {/* Single sliding highlight thumb — no snapping, no color transition lag on theme flip */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 bottom-0 left-0 bg-white dark:bg-[#232329] shadow-[0_1px_3px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)] ${thumbRadius} ${
          size === 'sm' ? 'my-0.5' : 'my-1'
        } ${
          thumb.ready
            ? 'transition-[transform,width] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
            : ''
        }`}
        style={{
          transform: `translateX(${thumb.left}px)`,
          width: `${thumb.width}px`,
          opacity: thumb.width > 0 ? 1 : 0,
        }}
      />

      {options.map((opt, idx) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black/20 dark:focus-visible:ring-white/30 ${btnSizeClass} ${
              fullWidth ? 'flex-1 text-center' : ''
            } ${
              active
                ? 'text-[#141416] dark:text-[#f2f2f4]'
                : 'text-[#71717a] dark:text-[#868692] hover:text-[#141416] dark:hover:text-[#e4e4e8]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
