import { formatRupees } from "@/lib/guild.js";

// Renders all rupee amounts in Source Serif 4 (weight 600) with Indian digit grouping
export default function MoneyText({
  amount,
  signed = false,
  negative = false,
  showDecimals = false,
  className = "",
  style,
}) {
  const num = Number(amount ?? 0);
  const isNeg = negative || (signed && num < 0);
  const prefix = isNeg ? "−" : signed && num > 0 ? "+" : "";

  return (
    <span
      className={className}
      style={{
        fontFamily: "var(--font-body)",
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {prefix}
      {formatRupees(num, { showDecimals })}
    </span>
  );
}
