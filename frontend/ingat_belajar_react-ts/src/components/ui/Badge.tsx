import type { ReactNode } from "react";
import type { Tone } from "../../data/mock";
import { cx } from "../../lib/cx";

export default function Badge({ tone = "brand", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={cx("badge", tone !== "brand" && `badge--${tone}`)}>{children}</span>;
}
