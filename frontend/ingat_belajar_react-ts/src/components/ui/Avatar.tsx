import { cx } from "../../lib/cx";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span className={cx("avatar", large && "avatar--lg")} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
