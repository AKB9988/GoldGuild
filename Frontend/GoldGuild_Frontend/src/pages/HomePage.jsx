import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import MoneyText from "@/components/guild/MoneyText.jsx";
import LedgerRow from "@/components/guild/LedgerRow.jsx";
import RankBanner from "@/components/guild/RankBanner.jsx";
import BountyPoster from "@/components/guild/BountyPoster.jsx";
import WaxSeal from "@/components/guild/WaxSeal.jsx";
import { getCurrentMonthKey, getMonthName } from "@/lib/guild.js";

export default function HomePage({ setActiveNav }) {
  const monthKey = getCurrentMonthKey();
  const monthName = getMonthName();

  const { data: profile } = useQuery({
    queryKey: ["gamification-profile"],
    queryFn: async () => (await api.get("/api/gamification/profile")).data,
  });

  const { data: expenses = [], isLoading: loadingExp } = useQuery({
    queryKey: ["expenses"],
    queryFn: async () => (await api.get("/api/expenses")).data,
  });

  const { data: monthExpenses = [] } = useQuery({
    queryKey: ["expenses-month", monthKey],
    queryFn: async () => (await api.get(`/api/expenses/month/${monthKey}`)).data,
  });

  const { data: budgets = [] } = useQuery({
    queryKey: ["budget-status"],
    queryFn: async () => (await api.get("/api/budgets/status")).data,
  });

  const { data: goals = [] } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => (await api.get("/api/goals")).data,
  });

  const totalSpent = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [monthExpenses]
  );

  const totalBudget = useMemo(
    () => budgets.reduce((sum, b) => sum + Number(b.limitAmount || 0), 0),
    [budgets]
  );

  const goldLeft = totalBudget - totalSpent;
  const isOver = totalBudget > 0 && goldLeft < 0;

  const latestFour = useMemo(() => {
    return [...expenses]
      .sort((a, b) => {
        const dateDiff = String(b.date || "").localeCompare(String(a.date || ""));
        if (dateDiff !== 0) return dateDiff;
        return Number(b.id || 0) - Number(a.id || 0);
      })
      .slice(0, 4);
  }, [expenses]);

  const topGoal = useMemo(() => {
    const active = goals.filter((g) => !g.completed);
    return active[0] || goals[0] || null;
  }, [goals]);

  const xp = profile?.xp ?? 0;
  const streak = profile?.streakCount ?? 0;

  const mainPage = (
    <div className="flex flex-col h-full">
      <div className="mb-7">
        <p
          className="text-sm uppercase tracking-[0.14em]"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          Gold left in {monthName}
        </p>
        <div className="mt-1 flex items-baseline gap-3 flex-wrap">
          <MoneyText
            amount={totalBudget > 0 ? goldLeft : totalSpent}
            negative={isOver}
            className="text-4xl sm:text-5xl leading-none tracking-tight"
            style={{ color: isOver ? "var(--guild-red)" : "var(--ink)" }}
          />
          {totalBudget === 0 && (
            <span className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
              spent so far · fill a jar to set your purse
            </span>
          )}
          {isOver && (
            <span className="text-xs italic" style={{ color: "var(--guild-red)" }}>
              over your monthly purse
            </span>
          )}
        </div>
      </div>

      <div className="flex items-baseline justify-between pb-2 mb-1 guild-double-rule">
        <h1 className="text-2xl leading-none" style={{ color: "var(--ink)" }}>
          The ledger
        </h1>
        <button
          type="button"
          onClick={() => setActiveNav("Expenses")}
          className="text-xs underline underline-offset-4 cursor-pointer hover:opacity-75"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          Open full ledger
        </button>
      </div>

      <div className="flex-1">
        {loadingExp ? (
          <p className="py-8 text-sm italic" style={{ color: "var(--ink-soft)" }}>
            Opening the account book…
          </p>
        ) : latestFour.length === 0 ? (
          <p className="py-8 text-sm italic" style={{ color: "var(--ink-soft)" }}>
            No entries written yet. Record your first spend to begin the chronicle.
          </p>
        ) : (
          latestFour.map((exp) => <LedgerRow key={exp.id} expense={exp} />)
        )}
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setActiveNav("Expenses")}
          className="guild-btn-ink px-5 py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
        >
          Write an entry
        </button>
      </div>
    </div>
  );

  const sidePage = (
    <div className="flex flex-col gap-6">
      <RankBanner xp={xp} />

      <div>
        {topGoal ? (
          <button
            type="button"
            onClick={() => setActiveNav("Goals")}
            className="w-full text-left cursor-pointer"
            aria-label={`View bounty ${topGoal.name}`}
          >
            <BountyPoster goal={topGoal} angle={1.5} compact />
          </button>
        ) : (
          <div
            className="p-4 text-center border border-dashed rounded-[2px]"
            style={{
              backgroundColor: "var(--parchment-dark)",
              borderColor: "var(--ink-soft)",
            }}
          >
            <p
              className="text-xs uppercase tracking-[0.2em]"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Bounty Board
            </p>
            <p className="text-sm mt-1.5" style={{ color: "var(--ink)" }}>
              No bounties pinned yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveNav("Goals")}
              className="guild-btn-outline mt-3 px-3.5 py-2 min-h-[40px] text-xs rounded-[2px] cursor-pointer"
            >
              Post a bounty
            </button>
          </div>
        )}
      </div>

      <div
        className="pt-4 border-t flex flex-col items-center"
        style={{ borderColor: "var(--rule)" }}
      >
        <WaxSeal streak={streak} size={76} label="days sealed in a row" />
      </div>
    </div>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}
