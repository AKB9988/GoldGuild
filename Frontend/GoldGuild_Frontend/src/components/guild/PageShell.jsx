import {
  BookOpen,
  FlaskConical,
  Home,
  IdCard,
  ReceiptText,
  Shield,
  Target,
  Users,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/guild.js";

const NAV_ICONS = {
  Home: Home,
  Expenses: BookOpen,
  Settings: FlaskConical,
  Goals: Target,
  Leaderboard: Users,
  Slips: ReceiptText,
  Card: IdCard,
};

// Brown leather cover frame + top nav (desktop) / bottom tab bar (mobile)
export default function PageShell({
  activeNav,
  setActiveNav,
  onLogout,
  children,
}) {
  const username = localStorage.getItem("username") || "Member";

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="w-full max-w-[1220px] mx-auto px-3 sm:px-6 pt-3 sm:pt-5 pb-2.5 flex items-center justify-between gap-4"
        style={{ color: "var(--parchment)" }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: "var(--guild-red)",
              borderColor: "var(--parchment)",
              color: "var(--parchment)",
            }}
          >
            <Shield size={14} />
          </div>
          <span
            className="text-lg sm:text-xl tracking-wide truncate"
            style={{ fontFamily: "var(--font-display)", color: "var(--parchment)" }}
          >
            GoldGuild
          </span>
        </div>

        <nav aria-label="Account book pages" className="hidden md:flex items-center gap-1 lg:gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className="px-2.5 py-2 text-base cursor-pointer transition-opacity hover:opacity-100"
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--parchment)",
                  opacity: active ? 1 : 0.72,
                  borderBottom: active ? "2px solid var(--parchment)" : "2px solid transparent",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveNav("Card")}
            className="hidden sm:inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border cursor-pointer transition-colors hover:bg-[rgba(239,227,194,0.12)]"
            style={{
              borderColor: "rgba(239, 227, 194, 0.35)",
              color: "var(--parchment)",
            }}
            title="View Member Card"
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0"
              style={{
                backgroundColor: "var(--parchment)",
                color: "var(--ink)",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
              }}
              aria-hidden="true"
            >
              {username.charAt(0).toUpperCase()}
            </span>
            <span
              className="text-sm truncate max-w-[110px]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {username}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[36px] px-3 text-xs border rounded-[2px] cursor-pointer transition-colors hover:bg-[var(--parchment)] hover:text-[var(--ink)]"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--parchment)",
              borderColor: "var(--parchment-dark)",
            }}
          >
            Close Book
          </button>
        </div>
      </header>

      <div className="flex-1 w-full max-w-[1220px] mx-auto px-2.5 sm:px-6 pb-24 md:pb-10">
        <div
          className="guild-paper guild-book-shadow rounded-[4px] overflow-hidden border-[2px]"
          style={{ borderColor: "var(--ink)" }}
        >
          {children}
        </div>
      </div>

      <nav
        aria-label="Account book pages"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-7 border-t-[2px]"
        style={{
          backgroundColor: "var(--cover-brown)",
          borderColor: "var(--ink)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id] || Home;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              aria-current={active ? "page" : undefined}
              className="min-h-[52px] flex flex-col items-center justify-center gap-0.5 px-0.5 cursor-pointer"
              style={{
                color: "var(--parchment)",
                opacity: active ? 1 : 0.65,
                borderTop: active ? "2px solid var(--parchment)" : "2px solid transparent",
              }}
            >
              <Icon size={18} />
              <span
                className="text-[10px] leading-none truncate max-w-full"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// Two-page open-book spread: left main page, 3px ink spine, 350px side page
export function BookSpread({ main, side }) {
  return (
    <div className="flex flex-col md:flex-row min-h-[560px]">
      <main className="flex-1 min-w-0 p-5 sm:p-7 md:p-8">{main}</main>
      {side && (
        <>
          <div
            aria-hidden="true"
            className="guild-spine h-[3px] w-full md:h-auto md:w-[3px] shrink-0"
          />
          <aside className="w-full md:w-[350px] shrink-0 p-5 sm:p-7 md:p-6">
            {side}
          </aside>
        </>
      )}
    </div>
  );
}
