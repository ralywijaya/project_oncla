import { THEMES, useTheme, type Theme } from "../theme/ThemeProvider";

const LABELS: Record<Theme, string> = { laut: "Laut", senja: "Senja", malam: "Malam" };

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="themes" role="group" aria-label="Pilih tema">
      {THEMES.map((t) => (
        <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)}>
          {LABELS[t]}
        </button>
      ))}
    </div>
  );
}
