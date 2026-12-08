import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const styles = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-blue text-white hover:bg-[#2563eb]",
        secondary: "border border-line bg-surface text-ink hover:bg-[#f1f5f9]",
        ghost: "text-ink hover:bg-[#eef2ff]",
        coral: "bg-coral text-white hover:bg-[#ef5d49]",
      },
      size: {
        md: "h-11 px-5 text-sm",
        sm: "h-9 px-3.5 text-sm",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof styles>) {
  return <button className={cn(styles({ variant, size }), className)} {...props} />;
}
