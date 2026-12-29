import MoneyText from "./MoneyText.jsx";
import { getCategoryStamp } from "@/lib/guild.js";

// Simple CSS Ink Jar showing remaining budget fill (or red blot when overspent)
export default function InkJar({ budget }) {
  const meta = getCategoryStamp(budget.category);
  const limit = Number(budget.limitAmount || 0);
  const spent = Number(budget.spentAmount || 0);
  const remaining = limit - spent;
  const isOver = remaining < 0;
  const fillPct =
    limit > 0 ? Math.max(0, Math.min(100, Math.round((remaining / limit) * 100))) : 0;

  const ariaLabel = isOver
    ? `${meta.label} jar empty, overspent by ${Math.abs(Math.round(remaining))} rupees`
    : `${meta.label} jar ${fillPct}% full, ${Math.round(remaining)} rupees left of ${Math.round(limit)}`;

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex flex-col items-center mb-2" role="img" aria-label={ariaLabel}>
        <div
          className="w-10 h-2.5 rounded-t-[2px]"
          style={{ backgroundColor: "var(--ink)" }}
        />
        <div
          className="w-8 h-2 border-x-2"
          style={{
            backgroundColor: "var(--parchment-light)",
            borderColor: "var(--ink)",
          }}
        />
        <div
          className="relative w-16 h-20 rounded-b-2xl rounded-t-md border-2 overflow-hidden flex items-end"
          style={{
            backgroundColor: "var(--parchment-light)",
            borderColor: "var(--ink)",
          }}
        >
          {!isOver && fillPct > 0 && (
            <div
              className="w-full transition-all duration-200"
              style={{
                height: `${fillPct}%`,
                backgroundColor: meta.colorVar,
                opacity: 0.85,
              }}
            />
          )}
        </div>

        {isOver && (
          <div className="flex items-center gap-1 mt-1" aria-hidden="true">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--guild-red)" }} />
            <span className="w-8 h-2.5 rounded-full" style={{ backgroundColor: "var(--guild-red)" }} />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--guild-red)" }} />
          </div>
        )}
      </div>

      <h3
        className="text-base leading-tight"
        style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
      >
        {meta.label}
      </h3>

      {isOver ? (
        <div className="text-sm mt-0.5" style={{ color: "var(--guild-red)" }}>
          <MoneyText amount={Math.abs(remaining)} /> over
        </div>
      ) : (
        <div className="text-sm mt-0.5" style={{ color: "var(--ink)" }}>
          <MoneyText amount={remaining} /> left
        </div>
      )}

      <div className="text-xs" style={{ color: "var(--ink-soft)" }}>
        of <MoneyText amount={limit} />
      </div>
    </div>
  );
}
