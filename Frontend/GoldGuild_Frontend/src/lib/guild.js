// Single source of truth for GoldGuild Account Book ranks, seals, categories, and formatting.

export const XP_EXPENSE_ADDED = 10;

// Guild rank thresholds mapped from total XP
export const RANK_TIERS = [
  { name: "Apprentice", minXp: 0 },
  { name: "Bookkeeper", minXp: 200 },
  { name: "Treasurer", minXp: 500 },
  { name: "Guildmaster", minXp: 1500 },
];

export function getRankInfo(xpInput) {
  const xp = Math.max(0, Number(xpInput) || 0);
  let currentIndex = 0;
  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    if (xp >= RANK_TIERS[i].minXp) {
      currentIndex = i;
    }
  }
  const current = RANK_TIERS[currentIndex];
  const next = RANK_TIERS[currentIndex + 1] || null;

  if (!next) {
    return {
      rank: current.name,
      nextRank: null,
      xp,
      currentMinXp: current.minXp,
      nextMinXp: current.minXp,
      progressPct: 100,
    };
  }

  const span = next.minXp - current.minXp;
  const into = Math.max(0, xp - current.minXp);
  return {
    rank: current.name,
    nextRank: next.name,
    xp,
    currentMinXp: current.minXp,
    nextMinXp: next.minXp,
    progressPct: Math.min(100, Math.round((into / span) * 100)),
  };
}

// Streak wax seal colours (uses CSS variables defined in index.css)
export function getSealTier(streakInput) {
  const streak = Math.max(0, Number(streakInput) || 0);
  if (streak >= 100) {
    return {
      tier: "black",
      label: "100+ days",
      bgVar: "var(--seal-black)",
      ringVar: "var(--seal-gold-ring)",
      textVar: "var(--seal-ink)",
    };
  }
  if (streak >= 30) {
    return {
      tier: "gold",
      label: "30–99 days",
      bgVar: "var(--seal-gold)",
      ringVar: "var(--ink)",
      textVar: "var(--ink)",
    };
  }
  if (streak >= 7) {
    return {
      tier: "red",
      label: "7–29 days",
      bgVar: "var(--seal-red)",
      ringVar: "var(--parchment-light)",
      textVar: "var(--seal-ink)",
    };
  }
  return {
    tier: "brown",
    label: "1–6 days",
    bgVar: "var(--seal-brown)",
    ringVar: "var(--parchment-light)",
    textVar: "var(--seal-ink)",
  };
}

// Category stamp metadata mapped to all backend Category enum values
export const CATEGORY_STAMPS = {
  FOOD: { label: "Food", colorVar: "var(--stamp-food)", angle: -2 },
  TRAVEL: { label: "Travel", colorVar: "var(--stamp-travel)", angle: 1.8 },
  EDUCATION: { label: "Study", colorVar: "var(--stamp-study)", angle: -1.2 },
  ENTERTAINMENT: { label: "Fun", colorVar: "var(--stamp-fun)", angle: 2.5 },
  SHOPPING: { label: "Shopping", colorVar: "var(--stamp-fun)", angle: -2.4 },
  HEALTH: { label: "Health", colorVar: "var(--stamp-study)", angle: 1.1 },
  BILLS: { label: "Bills", colorVar: "var(--stamp-food)", angle: -0.9 },
  OTHER: { label: "Other", colorVar: "var(--stamp-muted)", angle: 2.1 },
};

// Primary four chips shown in the Ledger filter & stamp selector
export const PRIMARY_CATEGORIES = ["FOOD", "TRAVEL", "EDUCATION", "ENTERTAINMENT"];

export function getCategoryStamp(category) {
  return CATEGORY_STAMPS[category] || CATEGORY_STAMPS.OTHER;
}

export function getDeterministicAngle(seed, min = -2.5, max = 2.5) {
  const num = Number(seed) || String(seed || "").split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  const ratio = ((num * 37) % 100) / 100;
  return Number((min + ratio * (max - min)).toFixed(2));
}

export function formatRupees(value, { showDecimals = false } = {}) {
  const num = Number(value ?? 0);
  const abs = Math.abs(num);
  return (
    "₹" +
    abs.toLocaleString("en-IN", {
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    })
  );
}

export function getCurrentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function getLocalToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function getMonthName(date = new Date()) {
  return date.toLocaleString("en-IN", { month: "long" });
}

export const NAV_ITEMS = [
  { id: "Home", label: "Home" },
  { id: "Expenses", label: "Ledger" },
  { id: "Settings", label: "Jars" },
  { id: "Goals", label: "Bounties" },
  { id: "Leaderboard", label: "Roster" },
  { id: "Slips", label: "Slips" },
  { id: "Card", label: "Card" },
];
