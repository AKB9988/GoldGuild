import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import LedgerRow from "@/components/guild/LedgerRow.jsx";
import MoneyText from "@/components/guild/MoneyText.jsx";
import StampAnimation from "@/components/guild/StampAnimation.jsx";
import {
  CATEGORY_STAMPS,
  getCurrentMonthKey,
  getLocalToday,
  getMonthName,
} from "@/lib/guild.js";

const ALL_CATEGORIES = Object.keys(CATEGORY_STAMPS);

const FILTER_OPTIONS = [
  { id: "ALL", label: "All" },
  ...ALL_CATEGORIES.map((id) => ({ id, label: CATEGORY_STAMPS[id].label })),
];

export default function Expenses() {
  const qc = useQueryClient();
  const monthKey = getCurrentMonthKey();
  const monthName = getMonthName();

  const [activeFilter, setActiveFilter] = useState("ALL");

  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("FOOD");
  const [date, setDate] = useState(getLocalToday);
  const [formError, setFormError] = useState("");
  const [showRecordedStamp, setShowRecordedStamp] = useState(false);

  // Track recently struck entries so strike-through stays visible briefly with XP notice
  const [struckRows, setStruckRows] = useState({});

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ["expenses"],
    queryFn: async () => (await api.get("/api/expenses")).data,
  });

  const invalidateAll = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["expenses"] }),
      qc.invalidateQueries({ queryKey: ["expenses-month", monthKey] }),
      qc.invalidateQueries({ queryKey: ["budget-status"] }),
      qc.invalidateQueries({ queryKey: ["gamification-profile"] }),
    ]);

  const addExpenseMutation = useMutation({
    mutationFn: async (payload) => (await api.post("/api/expenses", payload)).data,
    onSuccess: async () => {
      setNote("");
      setAmount("");
      setFormError("");
      setShowRecordedStamp(true);
      await invalidateAll();
      setTimeout(() => setShowRecordedStamp(false), 1100);
    },
    onError: (err) => {
      setFormError(err?.response?.data?.message || "Could not seal this entry.");
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/expenses/${id}`);
    },
    onSuccess: async (_, id) => {
      await invalidateAll();
      setTimeout(() => {
        setStruckRows((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, 4500);
    },
    onError: (err, id) => {
      setStruckRows((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setFormError(err?.response?.data?.message || "Could not strike this entry.");
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!amount || Number.isNaN(parsed) || parsed <= 0) {
      setFormError("Enter how much gold was spent (greater than 0).");
      return;
    }
    setFormError("");
    addExpenseMutation.mutate({
      amount: parsed,
      category,
      note: note.trim() || CATEGORY_STAMPS[category]?.label || "Entry",
      date: date || getLocalToday(),
    });
  };

  const handleStrike = (expense) => {
    setStruckRows((prev) => ({ ...prev, [expense.id]: expense }));
    deleteExpenseMutation.mutate(expense.id);
  };

  // Merge active server rows with any just-struck rows so the strike-through notice remains visible
  const displayRows = useMemo(() => {
    const byId = new Map();
    for (const exp of expenses) {
      byId.set(exp.id, exp);
    }
    for (const [idStr, exp] of Object.entries(struckRows)) {
      const id = Number(idStr);
      if (!byId.has(id)) {
        byId.set(id, exp);
      }
    }

    return [...byId.values()]
      .filter((exp) => activeFilter === "ALL" || exp.category === activeFilter)
      .sort((a, b) => {
        const dateDiff = String(b.date || "").localeCompare(String(a.date || ""));
        if (dateDiff !== 0) return dateDiff;
        return Number(b.id || 0) - Number(a.id || 0);
      });
  }, [expenses, struckRows, activeFilter]);

  const monthTotal = useMemo(() => {
    return expenses
      .filter((e) => String(e.date || "").startsWith(monthKey))
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [expenses, monthKey]);

  const mainPage = (
    <div>
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          The ledger · {monthName}
        </h1>
        <div className="text-right">
          <span
            className="text-xs uppercase tracking-[0.12em] mr-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Total
          </span>
          <MoneyText amount={monthTotal} className="text-xl" style={{ color: "var(--ink)" }} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Filter by category">
        {FILTER_OPTIONS.map((opt) => {
          const active = activeFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveFilter(opt.id)}
              aria-pressed={active}
              className="min-h-[38px] px-3 py-1.5 text-sm rounded-[2px] border cursor-pointer transition-colors"
              style={{
                fontFamily: "var(--font-display)",
                backgroundColor: active ? "var(--ink)" : "transparent",
                color: active ? "var(--parchment-light)" : "var(--ink)",
                borderColor: active ? "var(--ink)" : "var(--ink-soft)",
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div>
        {isLoading ? (
          <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
            Reading the ledger…
          </p>
        ) : displayRows.length === 0 ? (
          <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
            No entries recorded for this filter yet.
          </p>
        ) : (
          displayRows.map((exp) => (
            <LedgerRow
              key={exp.id}
              expense={exp}
              struck={Boolean(struckRows[exp.id])}
              showDelete
              deleting={deleteExpenseMutation.isPending}
              onDelete={handleStrike}
            />
          ))
        )}
      </div>
    </div>
  );

  const sidePage = (
    <form onSubmit={handleSave} className="flex flex-col gap-4" noValidate>
      <h2
        className="text-xl pb-2 border-b"
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--ink)",
          borderColor: "var(--rule)",
        }}
      >
        Write an entry
      </h2>

      <div>
        <label
          htmlFor="ledger-note"
          className="block text-xs uppercase tracking-[0.12em] mb-1.5"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          What was it
        </label>
        <input
          id="ledger-note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Lunch at the canteen"
          className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
        />
      </div>

      <div>
        <label
          htmlFor="ledger-amount"
          className="block text-xs uppercase tracking-[0.12em] mb-1.5"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          How much gold (₹)
        </label>
        <input
          id="ledger-amount"
          type="number"
          min="0.01"
          step="any"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0"
          className="guild-input w-full px-3 py-2.5 min-h-[44px] text-base rounded-[2px]"
          style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
        />
      </div>

      <div>
        <span
          className="block text-xs uppercase tracking-[0.12em] mb-1.5"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          Choose a stamp
        </span>
        <div className="grid grid-cols-2 gap-2">
          {ALL_CATEGORIES.map((key) => {
            const meta = CATEGORY_STAMPS[key];
            const selected = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                aria-pressed={selected}
                className="min-h-[42px] px-2.5 py-2 text-xs uppercase tracking-widest rounded-[2px] border-[1.5px] cursor-pointer transition-colors"
                style={{
                  fontFamily: "var(--font-display)",
                  color: selected ? "var(--parchment-light)" : meta.colorVar,
                  backgroundColor: selected ? meta.colorVar : "var(--parchment-light)",
                  borderColor: meta.colorVar,
                }}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="ledger-date"
          className="block text-xs uppercase tracking-[0.12em] mb-1.5"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          Date
        </label>
        <input
          id="ledger-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
        />
      </div>

      {formError && (
        <p className="text-xs italic" style={{ color: "var(--guild-red)" }} role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={addExpenseMutation.isPending}
        className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
      >
        {addExpenseMutation.isPending ? "Sealing…" : "Seal the entry"}
      </button>

      <div className="min-h-[48px] flex items-center justify-center">
        <StampAnimation text="RECORDED" visible={showRecordedStamp} />
      </div>
    </form>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}