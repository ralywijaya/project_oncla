import { cx } from "../../lib/cx";

type ProgressTone = "ok" | "warn" | "danger";

interface ProgressProps {
  value: number; // 0–100
  label?: string;
  tone?: ProgressTone; // jika kosong, warna mengikuti nilai
}

function toneOf(value: number): ProgressTone {
  if (value >= 65) return "ok";
  if (value >= 40) return "warn";
  return "danger";
}

export default function Progress({ value, label, tone }: ProgressProps) {
  const safe = Math.max(0, Math.min(100, value));
  const t = tone ?? toneOf(safe);
  return (
    <div
      className={cx("progress", t !== "ok" && `progress--${t}`)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safe)}
      aria-label={label}
    >
      <i style={{ width: `${safe}%` }} />
    </div>
  );
}
