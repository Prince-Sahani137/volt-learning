import type { ReactNode } from "react";
import { useSettingsStore } from "@/lib/store";
import { cn } from "@/lib/cn";
import { MoonIcon, SunIcon, VolumeOffIcon, VolumeOnIcon } from "./icons";

export function IconToggleButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:border-white/10 dark:bg-ink-soft dark:text-cream dark:hover:border-white/30",
      )}
    >
      {children}
    </button>
  );
}

export function SoundThemeToggles({ showSound = true }: { showSound?: boolean }) {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);
  const theme = useSettingsStore((state) => state.theme);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);

  return (
    <div className="flex items-center gap-2">
      {showSound ? (
        <IconToggleButton
          label={soundEnabled ? "Turn sound off" : "Turn sound on"}
          onClick={() => setSoundEnabled(!soundEnabled)}
          pressed={soundEnabled}
        >
          {soundEnabled ? <VolumeOnIcon className="h-5 w-5" /> : <VolumeOffIcon className="h-5 w-5" />}
        </IconToggleButton>
      ) : null}
      <IconToggleButton
        label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={toggleTheme}
        pressed={theme === "dark"}
      >
        {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
      </IconToggleButton>
    </div>
  );
}
