// Circular embossed guild member crest with initial
export default function MemberCrest({
  name = "?",
  size = 40,
  highlight = false,
  className = "",
}) {
  const initial = (name || "?").trim().charAt(0).toUpperCase();

  return (
    <div
      className={`rounded-full flex items-center justify-center shrink-0 select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: highlight ? "var(--ink)" : "var(--parchment-dark)",
        color: highlight ? "var(--parchment-light)" : "var(--ink)",
        border: `1.5px solid var(--ink)`,
        boxShadow: "inset 0 0 0 2px rgba(239, 227, 194, 0.35)",
        fontFamily: "var(--font-display)",
        fontSize: Math.round(size * 0.44),
      }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
