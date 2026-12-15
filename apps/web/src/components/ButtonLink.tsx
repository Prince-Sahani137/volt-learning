import type { ReactNode } from "react";
import { Link } from "react-router";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./Button";

export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  children,
}: {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={buttonClasses({ variant, size, fullWidth, className })}>
      {children}
    </Link>
  );
}
