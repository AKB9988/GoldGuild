import MoneyText from "./MoneyText.jsx";
import { getDeterministicAngle } from "@/lib/guild.js";

// Dashed I.O.U. slip for bill splitting / dues
export default function IouSlip({
  name,
  reason,
  amount,
  settled = false,
  youOwe = false,
  onAction,
  actionLabel = "Remind",
  seed,
}) {
  const angle = getDeterministicAngle(seed ?? name, -1.6, 1.6);

  return (
    <div
      className="relative p-4 rounded-[2px] border-[1.5px] border-dashed transition-opacity"
      style={{
        backgroundColor: settled ? "var(--parchment)" : "var(--parchment-light)",
        borderColor: settled ? "var(--rule)" : "var(--ink-soft)",
        transform: `rotate(${angle}deg)`,
        opacity: settled ? 0.72 : 1,
      }}
    >
      <div
        className="text-xs uppercase tracking-[0.26em] pb-1.5 mb-2 border-b"
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--ink-soft)",
          borderColor: "var(--rule)",
        }}
      >
        I.O.U.
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div
            className="text-base leading-snug truncate"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
          >
            {name}
          </div>
          <div className="text-xs mt-0.5 truncate" style={{ color: "var(--ink-soft)" }}>
            {reason || (youOwe ? "you owe" : "owes you")}
          </div>
        </div>

        <MoneyText
          amount={amount}
          className="text-base shrink-0"
          style={{ color: youOwe ? "var(--guild-red)" : "var(--ink)" }}
        />
      </div>

      {!settled && onAction && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onAction}
            className="guild-btn-outline text-xs px-3 py-1.5 min-h-[36px] rounded-[2px] cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}

      {settled && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="uppercase tracking-[0.2em] text-sm px-3 py-1 border-[2.5px] rounded-[2px]"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--guild-green)",
              borderColor: "var(--guild-green)",
              backgroundColor: "rgba(239, 227, 194, 0.88)",
              transform: "rotate(-8deg)",
            }}
          >
            Settled
          </span>
        </div>
      )}
    </div>
  );
}
