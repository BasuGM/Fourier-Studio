"use client";

import * as Slider from "@radix-ui/react-slider";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display?: string;
  hint?: string;
};

export function SliderField({ label, value, min, max, step, onChange, display, hint }: Props) {
  return (
    <label className="grid gap-2">
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="font-mono text-xs text-muted">{display ?? value}</span>
      </span>
      <Slider.Root
        className="relative flex h-7 min-w-0 touch-none items-center select-none"
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => onChange(next)}
      >
        <Slider.Track className="relative h-2 grow rounded-full bg-[#e8ecf4]">
          <Slider.Range className="absolute h-full rounded-full bg-blue" />
        </Slider.Track>
        <Slider.Thumb aria-label={label} aria-valuetext={display ?? String(value)} className="block size-5 rounded-full border-2 border-white bg-blue shadow-md" />
      </Slider.Root>
      {hint ? <span className="text-xs leading-5 text-muted">{hint}</span> : null}
    </label>
  );
}
