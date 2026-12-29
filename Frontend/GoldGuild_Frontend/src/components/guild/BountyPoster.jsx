import MoneyText from "./MoneyText.jsx";
import { getDeterministicAngle } from "@/lib/guild.js";

// Slightly rotated "WANTED" bounty poster used on Home and Bounties screens
export default function BountyPoster({
  goal,
  angle,
  compact = false,
  children,
}) {
  if (!goal) return null;

  const target = Number(goal.targetAmount || 0);
  const current = Number(goal.currentAmount || 0);
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const done = Boolean(goal.completed || pct >= 100);
  const rotate = angle !== undefined ? angle : getDeterministicAngle(goal.id, -1.5, 1.0);

  return (
    <div
      className="relative p-4 rounded-[2px] guild-poster-shadow"
      style={{
        backgroundColor: "var(--parchment-dark)",
        border: "1.5px solid var(--ink)",
        transform: `rotate(${rotate}deg)`,
        opacity: done ? 0.78 : 1,
      }}
    >
      <span
        aria-hidden="true"
        className="block w-2.5 h-2.5 rounded-full mx-auto -mt-2.5 mb-2"
        style={{ backgroundColor: "var(--ink)" }}
      />

      <div
        className="text-center uppercase tracking-[0.22em] text-xs pb-1.5 mb-2 border-b"
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--ink)",
          borderColor: "var(--ink-soft)",
        }}
      >
        Wanted
      </div>

      <h3
        className={`text-center leading-snug ${compact ? "text-base" : "text-lg"}`}
        style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      >
        {goal.name}
      </h3>

      <div
        className="text-center text-xs mt-1 mb-3"
        style={{ color: "var(--ink-soft)" }}
      >
        Bounty: <MoneyText amount={target} style={{ color: "var(--ink)" }} />
      </div>

      <div
        className="w-full h-2.5 overflow-hidden rounded-[1px] border"
        style={{
          backgroundColor: "var(--parchment-light)",
          borderColor: "var(--ink-soft)",
        }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${goal.name} captured ${pct}%`}
      >
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${pct}%`,
            backgroundColor: "var(--guild-green)",
          }}
        />
      </div>

      <div className="flex items-baseline justify-between mt-1.5 text-xs">
        <span style={{ color: "var(--guild-green)", fontWeight: 600 }}>
          {pct}% captured
        </span>
        <span style={{ color: "var(--ink-soft)" }}>
          <MoneyText amount={current} /> saved
        </span>
      </div>

      {done && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-label="Claimed"
        >
          <span
            className="uppercase tracking-[0.2em] text-xl px-4 py-1 border-[3px] rounded-[2px]"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--guild-red)",
              borderColor: "var(--guild-red)",
              backgroundColor: "rgba(239, 227, 194, 0.85)",
              transform: "rotate(-14deg)",
            }}
          >
            Claimed
          </span>
        </div>
      )}

      {children && <div className="mt-3 pt-3 border-t" style={{ borderColor: "var(--rule)" }}>{children}</div>}
    </div>
  );
}
