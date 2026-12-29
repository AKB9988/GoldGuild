import { getSealTier } from "@/lib/guild.js";

// Simple CSS circle wax seal showing a member's streak count
export default function WaxSeal({
  streak = 0,
  size = 64,
  className = "",
  label,
}) {
  const tier = getSealTier(streak);

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div
        role="img"
        aria-label={`${streak} day streak seal`}
        className="rounded-full flex items-center justify-center shrink-0 select-none"
        style={{
          width: size,
          height: size,
          backgroundColor: tier.bgVar,
          color: tier.textVar,
          border: `3px solid ${tier.tier === "black" ? tier.ringVar : "var(--ink)"}`,
          boxShadow: `inset 0 0 0 4px ${tier.ringVar}`,
          fontFamily: "var(--font-body)",
          fontWeight: 600,
          fontSize: Math.round(size * 0.34),
        }}
      >
        {streak}
      </div>

      {label && (
        <span
          className="mt-1.5 text-xs text-center leading-tight"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
