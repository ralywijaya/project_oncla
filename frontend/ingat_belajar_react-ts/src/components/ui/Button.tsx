import type { ButtonHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

type Variant = "solid" | "ghost" | "accent";
type Size = "md" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export default function Button({ variant = "solid", size = "md", className, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx("btn", variant !== "solid" && `btn--${variant}`, size === "sm" && "btn--sm", className)}
      {...rest}
    />
  );
}
