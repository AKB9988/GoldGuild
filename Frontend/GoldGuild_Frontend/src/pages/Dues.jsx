import { useMemo, useState } from "react";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import IouSlip from "@/components/guild/IouSlip.jsx";
import MoneyText from "@/components/guild/MoneyText.jsx";
import { formatRupees, getLocalToday } from "@/lib/guild.js";

export default function Dues() {
  const qc = useQueryClient();

  const [billName, setBillName] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [newPersonName, setNewPersonName] = useState("");
  const [date, setDate] = useState(getLocalToday);
  const [lastBill, setLastBill] = useState(null);
  const [filterPersonId, setFilterPersonId] = useState("ALL");
  const [feedback, setFeedback] = useState(null);

  const { data: people = [], isLoading } = useQuery({
    queryKey: ["dues-people"],
    queryFn: async () => (await api.get("/api/dues/people")).data,
  });

  // Load history entries for every person so all entries can be shown on the page
  const historyQueries = useQueries({
    queries: people.map((person) => ({
      queryKey: ["dues-history", person.id],
      queryFn: async () => (await api.get(`/api/dues/people/${person.id}/history`)).data,
    })),
  });

  const loadingEntries = historyQueries.some((q) => q.isLoading);

  const allEntries = useMemo(() => {
    const combined = [];
    for (const q of historyQueries) {
      if (q.data?.entries?.length) {
        combined.push(...q.data.entries);
      }
    }
    return combined.sort((a, b) => {
      const dateDiff = String(b.date || "").localeCompare(String(a.date || ""));
      if (dateDiff !== 0) return dateDiff;
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, [historyQueries]);

  const filteredEntries = useMemo(() => {
    if (filterPersonId === "ALL") return allEntries;
    return allEntries.filter((entry) => entry.personId === filterPersonId);
  }, [allEntries, filterPersonId]);

  const invalidateDues = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["dues-people"] }),
      qc.invalidateQueries({ queryKey: ["dues-history"] }),
    ]);
  };

  const addPersonMutation = useMutation({
    mutationFn: async (name) => (await api.post("/api/dues/people", { name })).data,
    onSuccess: async (created) => {
      setNewPersonName("");
      setSelectedIds((prev) => [...prev, created.id]);
      setFeedback({ type: "ok", text: `${created.name} added to slips.` });
      await invalidateDues();
      setTimeout(() => setFeedback(null), 3000);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not add person.",
      });
    },
  });

  const writeSlipsMutation = useMutation({
    mutationFn: async (entries) => (await api.post("/api/dues/entries", { entries })).data,
    onSuccess: async (_, entries) => {
      if (billName.trim() && Number(totalAmount) > 0) {
        setLastBill({
          name: billName.trim(),
          date: date || getLocalToday(),
          total: Number(totalAmount),
        });
      }
      setBillName("");
      setTotalAmount("");
      setSelectedIds([]);
      setFeedback({
        type: "ok",
        text: entries.length === 1 ? "Slip written." : `${entries.length} slips written.`,
      });
      await invalidateDues();
      setTimeout(() => setFeedback(null), 3500);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not write slips.",
      });
    },
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (entryId) => {
      await api.delete(`/api/dues/entries/${entryId}`);
    },
    onSuccess: async () => {
      setFeedback({ type: "ok", text: "Entry struck from slips." });
      await invalidateDues();
      setTimeout(() => setFeedback(null), 3000);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not delete entry.",
      });
    },
  });

  const togglePerson = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const parsedTotal = Number(totalAmount) || 0;
  const shareEach = selectedIds.length > 0 && parsedTotal > 0 ? parsedTotal / selectedIds.length : 0;

  const stillOwedToYou = useMemo(
    () =>
      people.reduce((sum, p) => {
        const bal = Number(p.balance || 0);
        return bal > 0 ? sum + bal : sum;
      }, 0),
    [people]
  );

  const handleAddPerson = (e) => {
    e.preventDefault();
    const trimmed = newPersonName.trim();
    if (!trimmed) return;
    addPersonMutation.mutate(trimmed);
  };

  const handleWriteSlips = (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setFeedback({ type: "error", text: "Pick at least one person." });
      return;
    }
    if (parsedTotal <= 0) {
      setFeedback({ type: "error", text: "Enter a bill total greater than 0." });
      return;
    }
    const perPerson = Number((parsedTotal / selectedIds.length).toFixed(2));
    const reason = billName.trim() || "Shared bill";
    const entries = selectedIds.map((personId) => ({
      personId,
      amount: perPerson,
      type: "GAVE",
      reason,
      date: date || getLocalToday(),
    }));
    writeSlipsMutation.mutate(entries);
  };

  const handleSettle = (person) => {
    const bal = Number(person.balance || 0);
    if (bal === 0) return;
    writeSlipsMutation.mutate([
      {
        personId: person.id,
        amount: Math.abs(bal),
        type: bal > 0 ? "GOT" : "GAVE",
        reason: "Settled",
        date: getLocalToday(),
      },
    ]);
  };

  const headingTitle = lastBill ? `${lastBill.name} · ${lastBill.date}` : "I.O.U. Slips";
  const headingAmount = lastBill ? lastBill.total : stillOwedToYou;

  const mainPage = (
    <div>
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          {headingTitle}
        </h1>
        <div className="text-right">
          <span
            className="text-xs uppercase tracking-[0.12em] mr-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            {lastBill ? "Bill total" : "Still owed"}
          </span>
          <MoneyText amount={headingAmount} className="text-xl" style={{ color: "var(--ink)" }} />
        </div>
      </div>

      {isLoading ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          Gathering the slips…
        </p>
      ) : people.length === 0 ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          No slips written yet. Add someone on the side page or invite a friend from the Roster.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
            {people.map((person) => {
              const bal = Number(person.balance || 0);
              const settled = bal === 0;
              const youOwe = bal < 0;

              return (
                <div
                  key={person.id}
                  className="cursor-pointer"
                  onClick={() =>
                    setFilterPersonId((prev) => (prev === person.id ? "ALL" : person.id))
                  }
                >
                  <IouSlip
                    seed={person.id}
                    name={person.name}
                    reason={
                      settled ? "All even" : youOwe ? "you owe them" : "owes you"
                    }
                    amount={Math.abs(bal)}
                    settled={settled}
                    youOwe={youOwe}
                    actionLabel={youOwe ? "Settle" : "Remind · Settle"}
                    onAction={(e) => {
                      e?.stopPropagation?.();
                      handleSettle(person);
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-baseline justify-between gap-3 pb-2 mb-3 guild-double-rule flex-wrap">
            <h2 className="text-xl leading-none" style={{ color: "var(--ink)" }}>
              All entries
            </h2>
            <span className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
              {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Filter entries by person">
            <button
              type="button"
              onClick={() => setFilterPersonId("ALL")}
              aria-pressed={filterPersonId === "ALL"}
              className="min-h-[34px] px-2.5 py-1 text-xs rounded-[2px] border cursor-pointer"
              style={{
                fontFamily: "var(--font-display)",
                backgroundColor: filterPersonId === "ALL" ? "var(--ink)" : "transparent",
                color: filterPersonId === "ALL" ? "var(--parchment-light)" : "var(--ink)",
                borderColor: filterPersonId === "ALL" ? "var(--ink)" : "var(--ink-soft)",
              }}
            >
              All
            </button>
            {people.map((person) => {
              const active = filterPersonId === person.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => setFilterPersonId(person.id)}
                  aria-pressed={active}
                  className="min-h-[34px] px-2.5 py-1 text-xs rounded-[2px] border cursor-pointer"
                  style={{
                    fontFamily: "var(--font-display)",
                    backgroundColor: active ? "var(--ink)" : "transparent",
                    color: active ? "var(--parchment-light)" : "var(--ink)",
                    borderColor: active ? "var(--ink)" : "var(--ink-soft)",
                  }}
                >
                  {person.name}
                </button>
              );
            })}
          </div>

          {loadingEntries ? (
            <p className="py-6 text-sm italic" style={{ color: "var(--ink-soft)" }}>
              Reading slip entries…
            </p>
          ) : filteredEntries.length === 0 ? (
            <p className="py-6 text-sm italic" style={{ color: "var(--ink-soft)" }}>
              No individual entries recorded yet.
            </p>
          ) : (
            <div>
              {filteredEntries.map((entry) => {
                const gave = entry.type === "GAVE";
                const running = Number(entry.runningBalance || 0);
                const formattedDate = entry.date
                  ? new Date(entry.date + "T00:00:00").toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })
                  : "";

                return (
                  <div
                    key={entry.id}
                    className="py-3 border-b flex items-start sm:items-center gap-2.5 sm:gap-3 animate-guild-fade"
                    style={{ borderColor: "var(--rule)" }}
                  >
                    <span
                      className="text-xs shrink-0 w-12 pt-0.5 sm:pt-0"
                      style={{
                        color: "var(--ink-soft)",
                        fontFamily: "var(--font-body)",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {formattedDate}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-sm truncate"
                          style={{ fontFamily: "var(--font-body)", color: "var(--ink)" }}
                        >
                          <strong style={{ fontWeight: 600 }}>{entry.personName}</strong>
                          {" · "}
                          {entry.reason}
                        </span>
                        <span
                          className="inline-block uppercase tracking-widest text-[10px] leading-none px-1.5 py-0.5 border rounded-[2px]"
                          style={{
                            fontFamily: "var(--font-display)",
                            color: gave ? "var(--guild-red)" : "var(--guild-green)",
                            borderColor: gave ? "var(--guild-red)" : "var(--guild-green)",
                          }}
                        >
                          {gave ? "Gave" : "Got"}
                        </span>
                      </div>
                      <div className="text-[11px] mt-0.5" style={{ color: "var(--ink-soft)" }}>
                        Running balance:{" "}
                        <MoneyText
                          amount={running}
                          signed
                          style={{
                            color:
                              running > 0
                                ? "var(--guild-green)"
                                : running < 0
                                ? "var(--guild-red)"
                                : "var(--ink-soft)",
                          }}
                        />
                      </div>
                    </div>

                    <MoneyText
                      amount={entry.amount}
                      className="text-sm shrink-0"
                      style={{ color: gave ? "var(--ink)" : "var(--guild-green)" }}
                    />

                    <button
                      type="button"
                      onClick={() => deleteEntryMutation.mutate(entry.id)}
                      disabled={deleteEntryMutation.isPending}
                      aria-label={`Delete ${entry.personName} entry ${entry.reason}`}
                      title="Delete entry"
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-[2px] border border-transparent hover:border-[var(--guild-red)] cursor-pointer transition-colors disabled:opacity-40"
                      style={{ color: "var(--ink-soft)" }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );

  const sidePage = (
    <div className="flex flex-col gap-5">
      <div
        className="p-3.5 rounded-[2px] border"
        style={{
          backgroundColor: "var(--parchment-dark)",
          borderColor: "var(--ink)",
        }}
      >
        <div
          className="text-xs uppercase tracking-[0.14em]"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
        >
          Still owed to you
        </div>
        <MoneyText
          amount={stillOwedToYou}
          className="text-2xl mt-1 block"
          style={{ color: "var(--ink)" }}
        />
      </div>

      <form onSubmit={handleWriteSlips} className="space-y-3" noValidate>
        <h2
          className="text-xl pb-2 border-b"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink)",
            borderColor: "var(--rule)",
          }}
        >
          Split a bill
        </h2>

        <div>
          <label
            htmlFor="slip-bill"
            className="block text-xs uppercase tracking-[0.12em] mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Bill name
          </label>
          <input
            id="slip-bill"
            type="text"
            value={billName}
            onChange={(e) => setBillName(e.target.value)}
            placeholder="Dinner at the tavern"
            className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="slip-total"
              className="block text-xs uppercase tracking-[0.12em] mb-1"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Total (₹)
            </label>
            <input
              id="slip-total"
              type="number"
              min="1"
              step="any"
              inputMode="decimal"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="1200"
              className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
              style={{ fontWeight: 600 }}
            />
          </div>
          <div>
            <label
              htmlFor="slip-date"
              className="block text-xs uppercase tracking-[0.12em] mb-1"
              style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
            >
              Date
            </label>
            <input
              id="slip-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="guild-input w-full px-2.5 py-2.5 min-h-[44px] text-xs rounded-[2px]"
            />
          </div>
        </div>

        <div>
          <span
            className="block text-xs uppercase tracking-[0.12em] mb-1.5"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Pick people
          </span>
          {people.length === 0 ? (
            <p className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
              Add a person below first.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {people.map((person) => {
                const checked = selectedIds.includes(person.id);
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => togglePerson(person.id)}
                    aria-pressed={checked}
                    className="min-h-[36px] px-2.5 py-1 text-xs rounded-[2px] border cursor-pointer"
                    style={{
                      fontFamily: "var(--font-body)",
                      backgroundColor: checked ? "var(--ink)" : "var(--parchment-light)",
                      color: checked ? "var(--parchment-light)" : "var(--ink)",
                      borderColor: checked ? "var(--ink)" : "var(--ink-soft)",
                    }}
                  >
                    {person.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {shareEach > 0 && (
          <p className="text-xs" style={{ color: "var(--ink-soft)" }}>
            <span style={{ fontWeight: 600, color: "var(--ink)" }}>
              {formatRupees(shareEach, { showDecimals: shareEach % 1 !== 0 })}
            </span>{" "}
            each across {selectedIds.length}{" "}
            {selectedIds.length === 1 ? "person" : "people"}
          </p>
        )}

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
          disabled={writeSlipsMutation.isPending}
          className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
        >
          {writeSlipsMutation.isPending ? "Writing…" : "Write the slips"}
        </button>
      </form>

      <form
        onSubmit={handleAddPerson}
        className="pt-4 border-t flex gap-2"
        style={{ borderColor: "var(--rule)" }}
      >
        <input
          type="text"
          aria-label="Add person name"
          placeholder="Add person by name"
          value={newPersonName}
          onChange={(e) => setNewPersonName(e.target.value)}
          className="guild-input flex-1 min-w-0 px-3 py-2 min-h-[40px] text-xs rounded-[2px]"
        />
        <button
          type="submit"
          disabled={addPersonMutation.isPending}
          className="guild-btn-outline px-3 py-2 min-h-[40px] text-xs rounded-[2px] cursor-pointer shrink-0"
        >
          Add
        </button>
      </form>
    </div>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}
