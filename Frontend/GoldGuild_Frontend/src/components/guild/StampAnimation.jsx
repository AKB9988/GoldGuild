// Red "RECORDED" stamp that thuds onto the page when an entry is saved
export default function StampAnimation({ text = "RECORDED", visible = false }) {
  if (!visible) return null;

  return (
    <div
      className="pointer-events-none flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <span
        className="animate-stamp-thud inline-block uppercase tracking-[0.18em] text-lg px-4 py-1.5 border-[3px] rounded-[3px] select-none"
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--guild-red)",
          borderColor: "var(--guild-red)",
          backgroundColor: "var(--parchment)",
        }}
      >
        {text}
      </span>
    </div>
  );
}
