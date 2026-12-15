import { cn } from "@/lib/cn";

export function ProgressSegments({
  total,
  done,
  current,
  className,
}: {
  total: number;
  done: number;
  current?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("flex w-full gap-1", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-2 flex-1 rounded-full transition-all",
            index < done
              ? "bg-volt-deep"
              : index === current
                ? "bg-ink/35 dark:bg-white/35"
                : "bg-ink/10 dark:bg-white/10",
          )}
        />
      ))}
    </div>
  );
}
