import type { ReactNode } from "react";
import { useState } from "react";
import { useSettingsStore } from "@/lib/store";
import { cn } from "@/lib/cn";
import { MoonIcon, SunIcon, VoiceIcon, VolumeOffIcon, VolumeOnIcon } from "./icons";
import { VoiceSettingsDialog } from "./VoiceSettings";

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

export function NarrationLanguageToggle() {
  const narrationLanguage = useSettingsStore((state) => state.narrationLanguage);
  const setNarrationLanguage = useSettingsStore((state) => state.setNarrationLanguage);
  const options = [
    { value: "en" as const, label: "EN", title: "English narration" },
    { value: "hinglish" as const, label: "HI", title: "Hinglish narration" },
  ];
  return (
    <div
      role="group"
      aria-label="Narration language"
      className="flex h-10 items-center rounded-full border-2 border-ink/10 bg-white p-0.5 dark:border-white/10 dark:bg-ink-soft"
    >
      {options.map((option) => {
        const active = narrationLanguage === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setNarrationLanguage(option.value)}
            aria-pressed={active}
            aria-label={option.title}
            title={option.title}
            className={cn(
              "h-8 rounded-full px-2 text-[11px] font-black uppercase tracking-wide transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50",
              active
                ? "bg-ink text-volt dark:bg-volt dark:text-ink"
                : "text-ink/50 hover:text-ink dark:text-cream/50 dark:hover:text-cream",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function SoundThemeToggles({ showSound = true }: { showSound?: boolean }) {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);
  const theme = useSettingsStore((state) => state.theme);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);
  const [voiceOpen, setVoiceOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        {showSound ? <NarrationLanguageToggle /> : null}
        {showSound ? (
          <IconToggleButton label="Voice settings" onClick={() => setVoiceOpen(true)} pressed={voiceOpen}>
            <VoiceIcon className="h-5 w-5" />
          </IconToggleButton>
        ) : null}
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
      <VoiceSettingsDialog open={voiceOpen} onClose={() => setVoiceOpen(false)} />
    </>
  );
}
