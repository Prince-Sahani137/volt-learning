import type { ExplainScreen as ExplainScreenType } from "@volt/schema";
import { useCallback } from "react";
import { ActionBar } from "@/components/ActionBar";
import { Button } from "@/components/Button";
import { ArrowRightIcon } from "@/components/icons";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { playTap } from "@/lib/sound";
import type { ScreenActions } from "./types";

export function ExplainScreen({ screen, onSolved, onNext, setMood }: { screen: ExplainScreenType } & ScreenActions) {
  const handleWidgetChange = useCallback(() => {}, []);

  const paragraphs = screen.body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  const handleContinue = () => {
    onSolved({ firstTry: true, attempts: 1, hintsUsed: 0 });
    setMood("idle");
    playTap();
    onNext();
  };

  return (
    <>
      {screen.title ? (
        <h1 className="mb-3 text-balance text-2xl font-black leading-tight sm:text-3xl">{screen.title}</h1>
      ) : null}

      <div className="space-y-4 text-base font-semibold leading-relaxed sm:text-lg">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {screen.widget ? (
        <div className="mt-6 rounded-3xl border-2 border-ink/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-ink-soft sm:p-5">
          <WidgetRenderer widget={screen.widget} onChange={handleWidgetChange} />
        </div>
      ) : null}

      <ActionBar>
        <div className="flex justify-end">
          <Button onClick={handleContinue} className="flex-1 sm:flex-none">
            {screen.cta ?? "Continue"} <ArrowRightIcon className="h-5 w-5" />
          </Button>
        </div>
      </ActionBar>
    </>
  );
}
