import { getCategoryStamp, getDeterministicAngle } from "@/lib/guild.js";

// Small rotated outlined stamp for expense categories
export default function CategoryStamp({ category, seed, className = "" }) {
  const meta = getCategoryStamp(category);
  const angle = seed !== undefined ? getDeterministicAngle(seed, -3, 3) : meta.angle;

  return (
    <span
      className={`inline-block uppercase tracking-widest text-[10px] leading-none px-1.5 py-1 border rounded-[2px] select-none ${className}`}
      style={{
        fontFamily: "var(--font-display)",
        color: meta.colorVar,
        borderColor: meta.colorVar,
        transform: `rotate(${angle}deg)`,
        letterSpacing: "0.08em",
      }}
    >
      {meta.label}
    </span>
  );
}
