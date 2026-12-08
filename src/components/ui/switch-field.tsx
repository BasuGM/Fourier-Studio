"use client";

import * as Switch from "@radix-ui/react-switch";

type Props = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function SwitchField({ label, checked, onChange }: Props) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="text-ink">{label}</span>
      <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        aria-label={label}
        className="relative h-6 w-11 shrink-0 rounded-full bg-[#d5dce8] transition-colors data-[state=checked]:bg-blue"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
    </label>
  );
}
