import { VolumeOnIcon } from "./icons";
import { Volt, type VoltMood } from "./Volt";

export function VoltBubble({
  text,
  mood = "idle",
  onReplay,
}: {
  text: string;
  mood?: VoltMood;
  onReplay?: () => void;
}) {
  return (
    <div className="mb-5 flex items-start gap-2 sm:mb-7 sm:gap-4">
      <Volt mood={mood} className="h-20 w-20 shrink-0 -mt-2 sm:h-24 sm:w-24" />
      <div className="relative min-w-0 flex-1 rounded-3xl rounded-tl-lg border-2 border-ink/10 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:px-5 sm:py-4">
        <p className="pr-8 text-base font-bold leading-snug sm:text-lg">{text}</p>
        {onReplay ? (
          <button
            type="button"
            onClick={onReplay}
            aria-label="Read this aloud again"
            title="Read aloud"
            className="absolute right-2.5 top-2.5 rounded-full p-2 text-ink/50 transition hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/50 dark:text-cream/50 dark:hover:bg-white/10 dark:hover:text-cream"
          >
            <VolumeOnIcon className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
