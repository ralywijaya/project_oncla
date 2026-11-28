import type { HTMLAttributes } from "react";
import { cx } from "../../lib/cx";

interface CardProps extends HTMLAttributes<HTMLElement> {
  flat?: boolean;
}

export default function Card({ flat = false, className, ...rest }: CardProps) {
  return <article className={cx("card", flat && "card--flat", className)} {...rest} />;
}
