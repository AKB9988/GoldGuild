import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import InkJar from "@/components/guild/InkJar.jsx";
import MoneyText from "@/components/guild/MoneyText.jsx";
import {
  CATEGORY_STAMPS,
  PRIMARY_CATEGORIES,
  getCurrentMonthKey,
  getMonthName,
} from "@/lib/guild.js";

const JAR_CATEGORIES = Object.keys(CATEGORY_STAMPS);

export default function Settings() {
  const qc = useQueryClient();
  const [month, setMonth] = useState(getCurrentMonthKey);
  const [category, setCategory] = useState("FOOD");
  const [limitAmount, setLimitAmount] = useState("");
  const [showForm, setShowForm] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const monthLabel = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    if (!y || !m) return getMonthName();
    return new Date(y, m - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
  }, [month]);

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ["budgets", month],
    queryFn: async () => (await api.get("/api/budgets/status", { params: { month } })).data,
  });

  const { data: monthExpenses = [] } = useQuery({
    queryKey: ["expenses-month", month],
    queryFn: async () => (await api.get(`/api/expenses/month/${month}`)).data,
  });

  const setBudgetMutation = useMutation({
    mutationFn: async (payload) => (await api.post("/api/budgets", payload)).data,
    onSuccess: async () => {
      setLimitAmount("");
      setFeedback({ type: "ok", text: "Jar filled and sealed." });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["budgets", month] }),
        qc.invalidateQueries({ queryKey: ["budget-status"] }),
      ]);
      setTimeout(() => setFeedback(null), 3000);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not fill jar.",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = Number(limitAmount);
    if (!limitAmount || Number.isNaN(parsed) || parsed <= 0) {
      setFeedback({ type: "error", text: "Enter a valid amount greater than 0." });
      return;
    }
    setBudgetMutation.mutate({ category, limitAmount: parsed, month });
  };

  const totalPurse = useMemo(
    () => budgets.reduce((sum, b) => sum + Number(b.limitAmount || 0), 0),
    [budgets]
  );

  const totalSpent = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [monthExpenses]
  );

  const jarCategories = useMemo(
    () => new Set(budgets.map((b) => b.category)),
    [budgets]
  );

  const notInAnyJar = useMemo(
    () =>
      monthExpenses
        .filter((e) => !jarCategories.has(e.category))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [monthExpenses, jarCategories]
  );

  const goldLeft = totalPurse - totalSpent;
  const blottedJars = budgets.filter(
    (b) => Number(b.spentAmount || 0) > Number(b.limitAmount || 0)
  );

  const mainPage = (
    <div>
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          Ink jars · {monthLabel}
        </h1>
        <label className="inline-flex items-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
          <span style={{ fontFamily: "var(--font-display)" }}>Month</span>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="guild-input px-2.5 py-1.5 text-xs rounded-[2px]"
          />
        </label>
      </div>

      {isLoading ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          Inspecting the ink shelf…
        </p>
      ) : budgets.length === 0 ? (
        <div>
          <p className="text-sm italic mb-6" style={{ color: "var(--ink-soft)" }}>
            No jars filled for {monthLabel} yet. Choose a category on the right to pour your first purse.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 opacity-50">
            {PRIMARY_CATEGORIES.map((cat) => (
              <InkJar
                key={cat}
                budget={{ id: `preview-${cat}`, category: cat, limitAmount: 0, spentAmount: 0 }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {budgets.map((b) => (
            <InkJar key={b.id || b.category} budget={b} />
          ))}
        </div>
      )}
    </div>
  );

  const sidePage = (
    <div className="flex flex-col gap-5">
      <div>
        <h2
          className="text-xl pb-2 mb-3 border-b"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink)",
            borderColor: "var(--rule)",
          }}
        >
          Monthly purse
        </h2>

        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-2 pb-1.5 border-b" style={{ borderColor: "var(--rule)" }}>
            <dt style={{ color: "var(--ink-soft)" }}>Purse</dt>
            <dd>
              <MoneyText amount={totalPurse} style={{ color: "var(--ink)" }} />
            </dd>
          </div>
          <div className="flex justify-between gap-2 pb-1.5 border-b" style={{ borderColor: "var(--rule)" }}>
            <dt style={{ color: "var(--ink-soft)" }}>Spent</dt>
            <dd>
              <MoneyText amount={totalSpent} style={{ color: "var(--ink)" }} />
            </dd>
          </div>
          <div className="flex justify-between gap-2 pb-1.5 border-b" style={{ borderColor: "var(--rule)" }}>
            <dt style={{ color: "var(--ink-soft)" }}>Not in any jar</dt>
            <dd>
              <MoneyText amount={notInAnyJar} style={{ color: "var(--ink-soft)" }} />
            </dd>
          </div>
          <div className="flex justify-between gap-2 pt-1">
            <dt style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>Gold left</dt>
            <dd>
              <MoneyText
                amount={goldLeft}
                negative={totalPurse > 0 && goldLeft < 0}
                style={{
                  color: totalPurse > 0 && goldLeft < 0 ? "var(--guild-red)" : "var(--ink)",
                }}
              />
            </dd>
          </div>
        </dl>
      </div>

      {blottedJars.length > 0 && (
        <div
          className="p-3.5 rounded-[2px] border-[1.5px]"
          style={{
            backgroundColor: "var(--parchment-dark)",
            borderColor: "var(--guild-red)",
          }}
          role="alert"
        >
          <p
            className="text-xs uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-display)", color: "var(--guild-red)" }}
          >
            Blotted {blottedJars.length === 1 ? "jar" : "jars"}
          </p>
          <ul className="mt-1.5 space-y-1 text-xs" style={{ color: "var(--ink)" }}>
            {blottedJars.map((b) => {
              const over = Number(b.spentAmount) - Number(b.limitAmount);
              const label = CATEGORY_STAMPS[b.category]?.label || b.category;
              return (
                <li key={b.id || b.category}>
                  {label} is <MoneyText amount={over} style={{ color: "var(--guild-red)" }} /> over.
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="pt-3 border-t" style={{ borderColor: "var(--rule)" }}>
        {!showForm ? (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
          >
            Fill a jar
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <h3
              className="text-lg"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
            >
              Fill a jar
            </h3>

            <div>
              <label
                htmlFor="jar-category"
                className="block text-xs uppercase tracking-[0.12em] mb-1"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
              >
                Category
              </label>
              <select
                id="jar-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px] cursor-pointer"
              >
                {JAR_CATEGORIES.map((id) => (
                  <option key={id} value={id}>
                    {CATEGORY_STAMPS[id].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="jar-limit"
                className="block text-xs uppercase tracking-[0.12em] mb-1"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
              >
                Limit amount (₹)
              </label>
              <input
                id="jar-limit"
                type="number"
                min="1"
                step="any"
                inputMode="decimal"
                placeholder="5000"
                value={limitAmount}
                onChange={(e) => setLimitAmount(e.target.value)}
                className="guild-input w-full px-3 py-2.5 min-h-[44px] text-base rounded-[2px]"
                style={{ fontWeight: 600 }}
              />
            </div>

            {feedback && (
              <p
                className="text-xs italic"
                style={{
                  color: feedback.type === "error" ? "var(--guild-red)" : "var(--guild-green)",
                }}
                role="status"
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={setBudgetMutation.isPending}
              className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
            >
              {setBudgetMutation.isPending ? "Pouring…" : "Fill a jar"}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}
