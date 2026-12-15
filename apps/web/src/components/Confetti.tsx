import { useMemo } from "react";

const COLORS = ["#ffd23f", "#4da8ff", "#ff6b5e", "#2ec4a6", "#f4b400", "#0e1b2c"];

/** A short, dependency-free confetti burst for lesson celebrations. */
export function Confetti({ count = 42 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.9 + Math.random() * 1.3,
        color: COLORS[index % COLORS.length],
        rotate: Math.round(Math.random() * 360),
        radius: index % 3 === 0 ? "50%" : "3px",
      })),
    [count],
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            borderRadius: piece.radius,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            transform: `rotate(${piece.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}
