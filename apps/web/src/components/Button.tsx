import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-2 border-ink/80 bg-volt text-ink shadow-[0_4px_0_0_#0e1b2c] hover:brightness-[1.04] active:translate-y-[3px] active:shadow-[0_1px_0_0_#0e1b2c] disabled:shadow-none dark:border-black/60 dark:shadow-[0_4px_0_0_rgba(0,0,0,0.5)]",
  secondary:
    "border-2 border-ink/15 bg-white text-ink hover:border-ink/35 dark:border-white/15 dark:bg-ink-soft dark:text-cream dark:hover:border-white/35",
  ghost:
    "bg-transparent text-ink/70 hover:bg-ink/5 dark:text-cream/75 dark:hover:bg-white/10",
  danger:
    "border-2 border-coral/30 bg-coral/10 text-coral hover:bg-coral/20 dark:border-coral/40",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-base",
  lg: "px-6 py-3.5 text-lg",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 rounded-2xl font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 disabled:cursor-not-allowed disabled:opacity-40",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    />
  );
}
