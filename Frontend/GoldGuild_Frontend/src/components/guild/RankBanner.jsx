import { getRankInfo } from "@/lib/guild.js";

// Guild red rank banner showing rank title and XP progress bar
export default function RankBanner({ xp = 0, className = "" }) {
  const info = getRankInfo(xp);

  return (
    <div
      className={`px-4 py-3.5 rounded-[3px] ${className}`}
      style={{
        backgroundColor: "var(--guild-red)",
        color: "var(--parchment-light)",
        border: "1.5px solid var(--ink)",
      }}
    >
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <span
          className="text-base leading-tight tracking-wide"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Rank: {info.rank}
        </span>
        <span
          className="text-xs leading-tight"
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 600,
            fontVariantNumeric: "tabular-nums",
            color: "var(--parchment)",
          }}
        >
          {info.nextRank
            ? `${info.xp.toLocaleString("en-IN")} / ${info.nextMinXp.toLocaleString("en-IN")} XP to ${info.nextRank}`
            : `${info.xp.toLocaleString("en-IN")} XP · Highest rank`}
        </span>
      </div>

      <div
        className="w-full h-1.5 mt-2.5 overflow-hidden rounded-[1px]"
        style={{ backgroundColor: "rgba(42, 26, 16, 0.38)" }}
        role="progressbar"
        aria-valuenow={info.progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progress to ${info.nextRank || "Guildmaster"}`}
      >
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${info.progressPct}%`,
            backgroundColor: "var(--parchment-light)",
          }}
        />
      </div>
    </div>
  );
}
