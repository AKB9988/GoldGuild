import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  Coins,
  Crown,
  Feather,
  Flag,
  FlaskConical,
  Shield,
  Star,
  Sun,
} from "lucide-react";
import api from "@/services/api.js";
import MemberCrest from "@/components/guild/MemberCrest.jsx";
import WaxSeal from "@/components/guild/WaxSeal.jsx";
import { getRankInfo, getSealTier, RANK_TIERS } from "@/lib/guild.js";

const ALL_BADGES = [
  { id: "FIRST_EXPENSE", label: "First Entry", icon: Feather, short: "E" },
  { id: "STREAK_7", label: "7-Day Seal", icon: Award, short: "7" },
  { id: "STREAK_30", label: "30-Day Seal", icon: Sun, short: "30" },
  { id: "FIRST_GOAL", label: "First Bounty", icon: Flag, short: "B" },
  { id: "GOAL_COMPLETED", label: "Claimed", icon: Shield, short: "C" },
  { id: "UNDER_BUDGET", label: "Full Jar", icon: FlaskConical, short: "J" },
  { id: "BUDGET_MASTER", label: "Jar Keeper", icon: Crown, short: "K" },
  { id: "LEVEL_5", label: "High Rank", icon: Star, short: "R" },
  { id: "XP_1000", label: "1,000 XP", icon: Coins, short: "1K" },
];

export default function MemberCard() {
  const [exportMessage, setExportMessage] = useState("");
  const username = localStorage.getItem("username") || "Guild Member";

  const { data: profile, isLoading } = useQuery({
    queryKey: ["gamification-profile"],
    queryFn: async () => (await api.get("/api/gamification/profile")).data,
  });

  const xp = profile?.xp ?? 0;
  const streak = profile?.streakCount ?? 0;
  const rankInfo = getRankInfo(xp);
  const sealTier = getSealTier(streak);

  const earnedSet = new Set(
    (profile?.badges || []).map((b) => (typeof b === "string" ? b : b.badgeType))
  );

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "Guild Roll";

  // Simple canvas export to download the Member Card as a PNG
  const handleShareCard = async () => {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 680;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const parchment = styles.getPropertyValue("--parchment").trim();
    const parchmentDark = styles.getPropertyValue("--parchment-dark").trim();
    const parchmentLight = styles.getPropertyValue("--parchment-light").trim();
    const ink = styles.getPropertyValue("--ink").trim();
    const inkSoft = styles.getPropertyValue("--ink-soft").trim();
    const rule = styles.getPropertyValue("--rule").trim();
    const red = styles.getPropertyValue("--guild-red").trim();

    ctx.fillStyle = parchment;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

    ctx.fillStyle = inkSoft;
    ctx.font = '20px "IM Fell English", Georgia, serif';
    ctx.fillText("GOLDGUILD · MEMBER CARD", 64, 88);

    ctx.fillStyle = parchmentDark;
    ctx.beginPath();
    ctx.arc(118, 184, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = '52px "IM Fell English", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(username.charAt(0).toUpperCase(), 118, 202);
    ctx.textAlign = "left";

    ctx.fillStyle = ink;
    ctx.font = '44px "IM Fell English", Georgia, serif';
    ctx.fillText(username, 198, 176);
    ctx.fillStyle = red;
    ctx.font = '25px "IM Fell English", Georgia, serif';
    ctx.fillText(`Rank: ${rankInfo.rank}`, 198, 212);

    const sealColor =
      sealTier.tier === "black"
        ? styles.getPropertyValue("--seal-black").trim()
        : sealTier.tier === "gold"
        ? styles.getPropertyValue("--seal-gold").trim()
        : sealTier.tier === "red"
        ? red
        : styles.getPropertyValue("--seal-brown").trim();

    ctx.fillStyle = sealColor;
    ctx.beginPath();
    ctx.arc(770, 184, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = sealTier.tier === "black" ? styles.getPropertyValue("--seal-gold-ring").trim() : parchment;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = sealTier.tier === "gold" ? ink : parchment;
    ctx.font = '600 30px "Source Serif 4", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(String(streak), 770, 194);
    ctx.fillStyle = inkSoft;
    ctx.font = '14px "IM Fell English", Georgia, serif';
    ctx.fillText("days sealed", 770, 254);
    ctx.textAlign = "left";

    ctx.strokeStyle = rule;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 274);
    ctx.lineTo(836, 274);
    ctx.stroke();

    ctx.fillStyle = inkSoft;
    ctx.font = '16px "IM Fell English", Georgia, serif';
    ctx.fillText("EXPERIENCE", 64, 314);
    ctx.fillText("MEMBER SINCE", 290, 314);
    ctx.fillText("BADGES EARNED", 545, 314);

    ctx.fillStyle = ink;
    ctx.font = '600 28px "Source Serif 4", Georgia, serif';
    ctx.fillText(`${xp.toLocaleString("en-IN")} XP`, 64, 352);
    ctx.fillText(memberSince, 290, 352);
    ctx.fillText(`${earnedSet.size} / ${ALL_BADGES.length}`, 545, 352);

    ctx.strokeStyle = rule;
    ctx.beginPath();
    ctx.moveTo(64, 388);
    ctx.lineTo(836, 388);
    ctx.stroke();

    ctx.fillStyle = inkSoft;
    ctx.font = '17px "IM Fell English", Georgia, serif';
    ctx.fillText("GUILD SEALS & CRESTS", 64, 424);

    ALL_BADGES.forEach((badge, index) => {
      const col = index % 5;
      const row = Math.floor(index / 5);
      const cx = 130 + col * 160;
      const cy = 480 + row * 108;
      const earned = earnedSet.has(badge.id);

      ctx.save();
      ctx.globalAlpha = earned ? 1 : 0.45;
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);

      if (earned) {
        ctx.fillStyle = red;
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = parchmentLight;
      } else {
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = rule;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = inkSoft;
      }

      ctx.font = '600 16px "Source Serif 4", Georgia, serif';
      ctx.textAlign = "center";
      ctx.fillText(badge.short, cx, cy + 6);

      ctx.fillStyle = earned ? ink : inkSoft;
      ctx.font = '14px "IM Fell English", Georgia, serif';
      ctx.fillText(badge.label, cx, cy + 46);
      ctx.restore();
    });

    const link = document.createElement("a");
    link.download = `goldguild-card-${username.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setExportMessage("Card saved as PNG.");
    setTimeout(() => setExportMessage(""), 3000);
  };

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto">
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          Member card
        </h1>
        <button
          type="button"
          onClick={handleShareCard}
          className="guild-btn-ink px-4 py-2 min-h-[42px] text-sm rounded-[2px] cursor-pointer"
        >
          Share card
        </button>
      </div>

      {exportMessage && (
        <p className="text-xs italic mb-4" style={{ color: "var(--guild-green)" }} role="status">
          {exportMessage}
        </p>
      )}

      {isLoading ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          Inscribing your member card…
        </p>
      ) : (
        <div
          className="p-1.5 rounded-[3px] guild-poster-shadow"
          style={{
            backgroundColor: "var(--parchment)",
            border: "2px solid var(--ink)",
          }}
        >
          <div className="p-5 sm:p-8 rounded-[2px]" style={{ border: "1.5px solid var(--ink)" }}>
            <div
              className="flex items-center justify-between gap-4 pb-5 border-b flex-wrap"
              style={{ borderColor: "var(--rule)" }}
            >
              <div className="flex items-center gap-4 min-w-0">
                <MemberCrest name={username} size={64} />
                <div className="min-w-0">
                  <p
                    className="text-[11px] uppercase tracking-[0.2em]"
                    style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
                  >
                    GoldGuild Roll
                  </p>
                  <h2 className="text-2xl sm:text-3xl truncate leading-tight" style={{ color: "var(--ink)" }}>
                    {username}
                  </h2>
                  <p
                    className="text-sm mt-0.5"
                    style={{ fontFamily: "var(--font-display)", color: "var(--guild-red)" }}
                  >
                    Rank: {rankInfo.rank}
                  </p>
                </div>
              </div>

              <WaxSeal streak={streak} size={70} label="days sealed" />
            </div>

            <div
              className="grid grid-cols-3 gap-4 py-5 border-b"
              style={{ borderColor: "var(--rule)" }}
            >
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.14em]"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
                >
                  Experience
                </div>
                <div className="text-lg sm:text-xl mt-0.5 font-semibold" style={{ color: "var(--ink)" }}>
                  {xp.toLocaleString("en-IN")} XP
                </div>
              </div>
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.14em]"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
                >
                  Member since
                </div>
                <div className="text-lg sm:text-xl mt-0.5 font-semibold" style={{ color: "var(--ink)" }}>
                  {memberSince}
                </div>
              </div>
              <div>
                <div
                  className="text-[11px] uppercase tracking-[0.14em]"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
                >
                  Badges
                </div>
                <div className="text-lg sm:text-xl mt-0.5 font-semibold" style={{ color: "var(--ink)" }}>
                  {earnedSet.size} / {ALL_BADGES.length}
                </div>
              </div>
            </div>

            <div className="pt-5">
              <h3
                className="text-xs uppercase tracking-[0.18em] mb-4"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
              >
                Guild seals & crests
              </h3>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
                {ALL_BADGES.map((badge) => {
                  const Icon = badge.icon;
                  const earned = earnedSet.has(badge.id);
                  return (
                    <div key={badge.id} className="flex flex-col items-center text-center">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: earned ? "var(--guild-red)" : "transparent",
                          color: earned ? "var(--parchment-light)" : "var(--ink-soft)",
                          border: earned
                            ? "1.5px solid var(--ink)"
                            : "1.5px dashed var(--rule)",
                          opacity: earned ? 1 : 0.45,
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <span
                        className="text-[11px] mt-1.5 leading-tight"
                        style={{
                          fontFamily: "var(--font-display)",
                          color: earned ? "var(--ink)" : "var(--ink-soft)",
                          opacity: earned ? 1 : 0.6,
                        }}
                      >
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <p
              className="mt-6 pt-4 border-t text-[11px] text-center"
              style={{ borderColor: "var(--rule)", color: "var(--ink-soft)" }}
            >
              Ranks:{" "}
              {RANK_TIERS.map((t) => `${t.name} ${t.minXp.toLocaleString("en-IN")} XP`).join(" · ")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
