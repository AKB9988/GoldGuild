import { useState } from "react";
import { Shield } from "lucide-react";

const CHAPTERS = [
  {
    id: "ledger",
    title: "The Ledger",
    summary: "Write daily spending on ruled parchment lines, tag each entry with a category stamp, and earn +10 XP every time you seal one.",
    note: "Strike out any entry to remove it and take back its XP.",
  },
  {
    id: "jars",
    title: "Ink Jars",
    summary: "Fill one ink jar per category each month. Watch the ink drain as you spend, and spot a red blot immediately if a jar runs dry.",
    note: "Monthly purse summary tracks every rupee left.",
  },
  {
    id: "bounties",
    title: "Bounty Board",
    summary: "Pin savings targets as WANTED posters. Track your green progress bar and earn a red CLAIMED stamp when the bounty is yours.",
    note: "+100 XP awarded for every completed bounty.",
  },
  {
    id: "roster",
    title: "Roster & Seals",
    summary: "Keep a daily streak to earn wax seals — brown, guild red, gold, and black with a gold ring — and compare ranks with friends.",
    note: "Climb from Apprentice to Bookkeeper, Treasurer, and Guildmaster.",
  },
  {
    id: "slips",
    title: "I.O.U. Slips",
    summary: "Split bills into dashed I.O.U. slips, inspect every individual entry with running balances, and mark paid slips SETTLED.",
    note: "Separate from your main ledger and budgets.",
  },
];

export default function LandingPage({ onNavigateToLogin, onNavigateToRegister }) {
  const [activeId, setActiveId] = useState(CHAPTERS[0].id);
  const active = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--cover-brown)" }}
    >
      <header
        className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-4"
        style={{ color: "var(--parchment)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: "var(--guild-red)",
              borderColor: "var(--parchment)",
              color: "var(--parchment)",
            }}
          >
            <Shield size={16} />
          </div>
          <span
            className="text-xl tracking-wide"
            style={{ fontFamily: "var(--font-display)", color: "var(--parchment)" }}
          >
            GoldGuild
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="min-h-[40px] px-3.5 text-sm border rounded-[2px] cursor-pointer transition-opacity hover:opacity-80"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--parchment)",
              borderColor: "rgba(239, 227, 194, 0.5)",
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={onNavigateToRegister}
            className="min-h-[40px] px-4 text-sm rounded-[2px] cursor-pointer transition-opacity hover:opacity-90"
            style={{
              fontFamily: "var(--font-display)",
              backgroundColor: "var(--parchment)",
              color: "var(--ink)",
              border: "1px solid var(--ink)",
            }}
          >
            Join guild
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-3 sm:px-6 py-4 sm:py-6 flex items-center">
        <div
          className="w-full guild-paper guild-book-shadow rounded-[4px] overflow-hidden border-[2px] flex flex-col md:flex-row"
          style={{ borderColor: "var(--ink)" }}
        >
          <section className="flex-1 p-6 sm:p-10 md:p-12 flex flex-col justify-center">
            <div className="mb-4">
              <span
                className="inline-block uppercase tracking-[0.2em] text-xs px-2.5 py-1 border rounded-[2px]"
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--guild-red)",
                  borderColor: "var(--guild-red)",
                  transform: "rotate(-2deg)",
                }}
              >
                Account Book
              </span>
            </div>

            <h1
              className="text-4xl sm:text-5xl leading-[1.08] tracking-tight"
              style={{ color: "var(--ink)" }}
            >
              Keep every rupee in the guild book.
            </h1>

            <p
              className="text-base sm:text-lg mt-4 leading-relaxed max-w-lg"
              style={{ color: "var(--ink-soft)", fontFamily: "var(--font-body)" }}
            >
              Log daily spending, watch your monthly ink jars, pin savings bounties, split I.O.U. slips, and earn wax seals for keeping your streak alive.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-8">
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="guild-btn-ink px-6 py-3 min-h-[46px] text-base rounded-[2px] cursor-pointer"
              >
                Open a new book (+50 XP)
              </button>
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="guild-btn-outline px-6 py-3 min-h-[46px] text-base rounded-[2px] cursor-pointer"
              >
                Sign in
              </button>
            </div>
          </section>

          <div
            aria-hidden="true"
            className="guild-spine h-[3px] w-full md:h-auto md:w-[3px] shrink-0"
          />

          <aside className="w-full md:w-[380px] shrink-0 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h2
                className="text-xl pb-2 mb-4 guild-double-rule"
                style={{ color: "var(--ink)" }}
              >
                Inside the book
              </h2>

              <div className="flex flex-wrap gap-1.5 mb-5" role="tablist" aria-label="Account book chapters">
                {CHAPTERS.map((chapter) => {
                  const selected = chapter.id === active.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveId(chapter.id)}
                      className="min-h-[38px] px-2.5 py-1.5 text-xs rounded-[2px] border cursor-pointer transition-colors"
                      style={{
                        fontFamily: "var(--font-display)",
                        backgroundColor: selected ? "var(--ink)" : "transparent",
                        color: selected ? "var(--parchment-light)" : "var(--ink)",
                        borderColor: selected ? "var(--ink)" : "var(--ink-soft)",
                      }}
                    >
                      {chapter.title}
                    </button>
                  );
                })}
              </div>

              <div
                className="p-4 rounded-[2px] border"
                style={{
                  backgroundColor: "var(--parchment-dark)",
                  borderColor: "var(--ink)",
                }}
              >
                <h3
                  className="text-lg leading-snug"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                >
                  {active.title}
                </h3>
                <p
                  className="text-sm mt-2 leading-relaxed"
                  style={{ color: "var(--ink)", fontFamily: "var(--font-body)" }}
                >
                  {active.summary}
                </p>
                <p
                  className="text-xs italic mt-3 pt-2.5 border-t"
                  style={{ color: "var(--ink-soft)", borderColor: "var(--rule)" }}
                >
                  {active.note}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t flex items-center justify-between gap-3" style={{ borderColor: "var(--rule)" }}>
              <span className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
                Ready to begin?
              </span>
              <button
                type="button"
                onClick={onNavigateToRegister}
                className="text-sm underline underline-offset-4 cursor-pointer hover:opacity-75"
                style={{ fontFamily: "var(--font-display)", color: "var(--guild-red)" }}
              >
                Sign up free
              </button>
            </div>
          </aside>
        </div>
      </main>

      <footer
        className="w-full max-w-[1120px] mx-auto px-4 sm:px-6 pb-6 pt-2 text-center text-xs"
        style={{ color: "var(--parchment-dark)" }}
      >
        <span style={{ fontFamily: "var(--font-display)" }}>GoldGuild</span> — Personal accounts, kept with ink and wax.
      </footer>
    </div>
  );
}
