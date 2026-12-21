import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api.js";
import {
    ArrowDownLeft,
    ArrowUpRight,
    Check,
    ChevronRight,
    Plus,
    Trash2,
    UserPlus,
    Users,
    Wallet,
    X,
} from "lucide-react";

const AMOUNT_CHIPS = [50, 100, 200, 500, 1000];

// Returns today's local date as YYYY-MM-DD (avoids UTC offset issues)
function getLocalToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatINR(value) {
    const num = Number(value || 0);
    return `₹${Math.abs(num).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;
}

function getBalanceLabel(balance) {
    const num = Number(balance || 0);
    if (num > 0) return `owes you ${formatINR(num)}`;
    if (num < 0) return `you owe ${formatINR(num)}`;
    return "settled";
}

function getBalanceColor(balance) {
    const num = Number(balance || 0);
    if (num > 0) return "text-emerald-400";
    if (num < 0) return "text-red-400";
    return "text-[#8A8A8A]";
}

function getInitials(name) {
    if (!name) return "??";
    return name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export default function Dues() {
    const qc = useQueryClient();

    // Quick add state
    const [selectedIds, setSelectedIds] = useState([]);
    const [sharedAmount, setSharedAmount] = useState("");
    const [customAmounts, setCustomAmounts] = useState({});
    const [reason, setReason] = useState("");
    const [date, setDate] = useState(getLocalToday);

    // Add non-user person state
    const [showAddPerson, setShowAddPerson] = useState(false);
    const [newPersonName, setNewPersonName] = useState("");

    // Selected person for history view
    const [activePersonId, setActivePersonId] = useState(null);

    // Inline feedback
    const [feedback, setFeedback] = useState(null);

    const showFeedback = (type, text) => {
        setFeedback({ type, text });
        setTimeout(() => {
            setFeedback((prev) => (prev?.text === text ? null : prev));
        }, 3500);
    };

    const { data: people = [], isLoading: loadingPeople } = useQuery({
        queryKey: ["dues-people"],
        queryFn: async () => {
            const res = await api.get("/api/dues/people");
            return res.data;
        },
    });

    const { data: history, isLoading: loadingHistory } = useQuery({
        queryKey: ["dues-history", activePersonId],
        queryFn: async () => {
            const res = await api.get(`/api/dues/people/${activePersonId}/history`);
            return res.data;
        },
        enabled: activePersonId !== null,
    });

    const addPersonMutation = useMutation({
        mutationFn: async (name) => {
            const res = await api.post("/api/dues/people", { name });
            return res.data;
        },
        onSuccess: async (created) => {
            setNewPersonName("");
            setShowAddPerson(false);
            await qc.invalidateQueries({ queryKey: ["dues-people"] });
            showFeedback("success", `${created.name} added to Guild Dues.`);
        },
        onError: (err) => {
            showFeedback("error", err?.response?.data?.message || "Could not add person.");
        },
    });

    const addEntriesMutation = useMutation({
        mutationFn: async (entries) => {
            const res = await api.post("/api/dues/entries", { entries });
            return res.data;
        },
        onSuccess: async (_, variables) => {
            await qc.invalidateQueries({ queryKey: ["dues-people"] });
            if (activePersonId !== null) {
                await qc.invalidateQueries({ queryKey: ["dues-history", activePersonId] });
            }
            const count = variables.length;
            showFeedback(
                "success",
                count === 1 ? "Entry saved." : `${count} entries saved.`
            );
        },
        onError: (err) => {
            showFeedback("error", err?.response?.data?.message || "Could not save entry.");
        },
    });

    const deleteEntryMutation = useMutation({
        mutationFn: async (entryId) => {
            await api.delete(`/api/dues/entries/${entryId}`);
        },
        onSuccess: async () => {
            await qc.invalidateQueries({ queryKey: ["dues-people"] });
            if (activePersonId !== null) {
                await qc.invalidateQueries({ queryKey: ["dues-history", activePersonId] });
            }
            showFeedback("success", "Entry deleted.");
        },
        onError: (err) => {
            showFeedback("error", err?.response?.data?.message || "Could not delete entry.");
        },
    });

    // Summary totals for the header cards
    const summary = useMemo(() => {
        let owedToYou = 0;
        let youOwe = 0;
        for (const p of people) {
            const bal = Number(p.balance || 0);
            if (bal > 0) owedToYou += bal;
            if (bal < 0) youOwe += Math.abs(bal);
        }
        return { owedToYou, youOwe, net: owedToYou - youOwe };
    }, [people]);

    const togglePerson = (personId) => {
        setSelectedIds((prev) => {
            if (prev.includes(personId)) {
                setCustomAmounts((amounts) => {
                    const next = { ...amounts };
                    delete next[personId];
                    return next;
                });
                return prev.filter((id) => id !== personId);
            }
            setCustomAmounts((amounts) => ({
                ...amounts,
                [personId]: sharedAmount,
            }));
            return [...prev, personId];
        });
    };

    // Choosing a shared chip/amount updates every currently ticked person
    const applySharedAmount = (value) => {
        setSharedAmount(value);
        setCustomAmounts((prev) => {
            const next = { ...prev };
            for (const id of selectedIds) {
                next[id] = value;
            }
            return next;
        });
    };

    const handlePerPersonAmount = (personId, value) => {
        setCustomAmounts((prev) => ({
            ...prev,
            [personId]: value,
        }));
    };

    const handleSelectAll = () => {
        if (selectedIds.length === people.length && people.length > 0) {
            setSelectedIds([]);
            setCustomAmounts({});
            return;
        }
        const allIds = people.map((p) => p.id);
        const amounts = {};
        for (const id of allIds) {
            amounts[id] = customAmounts[id] ?? sharedAmount;
        }
        setSelectedIds(allIds);
        setCustomAmounts(amounts);
    };

    const handleAddPersonSubmit = (e) => {
        e.preventDefault();
        const trimmed = newPersonName.trim();
        if (!trimmed) {
            showFeedback("error", "Enter a name first.");
            return;
        }
        addPersonMutation.mutate(trimmed);
    };

    const handleQuickSubmit = (type) => {
        if (selectedIds.length === 0) {
            showFeedback("error", "Tick at least one person.");
            return;
        }

        const entries = [];
        for (const personId of selectedIds) {
            const raw = customAmounts[personId];
            const parsed = Number(raw);
            if (!raw || Number.isNaN(parsed) || parsed <= 0) {
                const person = people.find((p) => p.id === personId);
                showFeedback(
                    "error",
                    `Enter a valid amount (> 0) for ${person?.name || "selected person"}.`
                );
                return;
            }
            entries.push({
                personId,
                amount: parsed,
                type,
                reason: reason.trim() || "Other",
                date: date || getLocalToday(),
            });
        }

        addEntriesMutation.mutate(entries, {
            onSuccess: () => {
                setSelectedIds([]);
                setCustomAmounts({});
                setSharedAmount("");
                setReason("");
                setDate(getLocalToday());
            },
        });
    };

    const handleSettleUp = (person) => {
        const balance = Number(person.balance || 0);
        if (balance === 0) return;

        // Bring balance back to zero with a single opposite entry
        const entry = {
            personId: person.id,
            amount: Math.abs(balance),
            type: balance > 0 ? "GOT" : "GAVE",
            reason: "Settled up",
            date: getLocalToday(),
        };
        addEntriesMutation.mutate([entry]);
    };

    const selectedPeople = people.filter((p) => selectedIds.includes(p.id));

    return (
        <div className="w-full max-w-5xl mx-auto text-zinc-200 font-sans pb-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                <div>
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold-dim flex items-center justify-center text-gold flex-shrink-0">
                            <Wallet size={18} />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                            Guild Dues
                        </h1>
                    </div>
                    <p className="text-xs text-[#8A8A8A] mt-1.5">
                        Track what friends owe you and what you owe them. Separate from your main expenses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowAddPerson((prev) => !prev)}
                    className="self-start sm:self-auto inline-flex items-center gap-2 bg-surface-card border border-gold-dim text-gold hover:bg-gold hover:text-[#0F0F0F] text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                    <UserPlus size={15} />
                    <span>Add Person</span>
                </button>
            </div>

            {/* Feedback Banner */}
            {feedback && (
                <div
                    className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-center justify-between gap-2 ${
                        feedback.type === "error"
                            ? "bg-red-500/10 border-red-500/30 text-red-300"
                            : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    }`}
                >
                    <span>{feedback.text}</span>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="opacity-70 hover:opacity-100 cursor-pointer"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Add Non-User Form */}
            {showAddPerson && (
                <form
                    onSubmit={handleAddPersonSubmit}
                    className="mb-5 bg-surface-card border border-gold-dim/70 rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5"
                >
                    <input
                        type="text"
                        value={newPersonName}
                        onChange={(e) => setNewPersonName(e.target.value)}
                        placeholder="Enter name (e.g. Rohan, Roommate)"
                        autoFocus
                        className="flex-1 bg-surface-2 border border-border-custom rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#666] outline-none focus:border-gold transition-colors"
                    />
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={addPersonMutation.isPending}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-gold text-[#0F0F0F] font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <Plus size={14} />
                            {addPersonMutation.isPending ? "Adding..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowAddPerson(false)}
                            className="px-3 py-2.5 rounded-xl bg-surface-2 border border-border-custom text-xs text-[#8A8A8A] hover:text-white transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Summary Strip */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-5">
                <div className="bg-surface-card border border-border-custom rounded-2xl p-3 sm:p-4">
                    <div className="text-[10px] sm:text-xs text-[#8A8A8A] uppercase tracking-wider font-semibold">
                        To get
                    </div>
                    <div className="text-base sm:text-xl font-extrabold text-emerald-400 mt-1 truncate">
                        {formatINR(summary.owedToYou)}
                    </div>
                </div>
                <div className="bg-surface-card border border-border-custom rounded-2xl p-3 sm:p-4">
                    <div className="text-[10px] sm:text-xs text-[#8A8A8A] uppercase tracking-wider font-semibold">
                        To pay
                    </div>
                    <div className="text-base sm:text-xl font-extrabold text-red-400 mt-1 truncate">
                        {formatINR(summary.youOwe)}
                    </div>
                </div>
                <div className="bg-surface-card border border-border-custom rounded-2xl p-3 sm:p-4">
                    <div className="text-[10px] sm:text-xs text-[#8A8A8A] uppercase tracking-wider font-semibold">
                        Net
                    </div>
                    <div
                        className={`text-base sm:text-xl font-extrabold mt-1 truncate ${getBalanceColor(
                            summary.net
                        )}`}
                    >
                        {summary.net === 0
                            ? "₹0"
                            : `${summary.net > 0 ? "+" : "-"}${formatINR(summary.net)}`}
                    </div>
                </div>
            </div>

            {/* Main Grid: Quick Add + People List */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Quick Add Panel */}
                <section className="lg:col-span-6 bg-surface-card border border-border-custom rounded-2xl p-4 sm:p-5 h-fit">
                    <div className="flex items-center justify-between mb-3.5">
                        <h2 className="text-sm font-bold text-white">Quick Add</h2>
                        {people.length > 0 && (
                            <button
                                type="button"
                                onClick={handleSelectAll}
                                className="text-[11px] font-semibold text-gold hover:text-amber-300 cursor-pointer"
                            >
                                {selectedIds.length === people.length
                                    ? "Clear all"
                                    : "Select all"}
                            </button>
                        )}
                    </div>

                    {/* People Checkboxes */}
                    <div className="mb-4">
                        <div className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider mb-2">
                            People
                        </div>
                        {loadingPeople ? (
                            <div className="text-xs text-[#8A8A8A] py-2">Loading people...</div>
                        ) : people.length === 0 ? (
                            <div className="text-xs text-[#666] bg-surface-2 border border-border-custom rounded-xl p-3">
                                No one here yet. Accepted friends show up automatically, or tap{" "}
                                <span className="text-gold font-semibold">Add Person</span> above.
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {people.map((person) => {
                                    const checked = selectedIds.includes(person.id);
                                    return (
                                        <button
                                            key={person.id}
                                            type="button"
                                            onClick={() => togglePerson(person.id)}
                                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                                checked
                                                    ? "bg-gold/20 border-gold text-gold"
                                                    : "bg-surface-2 border-border-custom text-zinc-300 hover:border-[#444]"
                                            }`}
                                        >
                                            <span
                                                className={`w-4 h-4 rounded flex items-center justify-center border ${
                                                    checked
                                                        ? "bg-gold border-gold text-[#0F0F0F]"
                                                        : "border-[#555]"
                                                }`}
                                            >
                                                {checked && <Check size={11} strokeWidth={3} />}
                                            </span>
                                            <span>{person.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Amount Chips + Custom */}
                    <div className="mb-4">
                        <div className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider mb-2">
                            Amount (₹)
                        </div>
                        <div className="flex flex-wrap gap-2 mb-2.5">
                            {AMOUNT_CHIPS.map((amt) => {
                                const active = String(sharedAmount) === String(amt);
                                return (
                                    <button
                                        key={amt}
                                        type="button"
                                        onClick={() => applySharedAmount(String(amt))}
                                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                            active
                                                ? "bg-gold text-[#0F0F0F] border-gold"
                                                : "bg-surface-2 text-zinc-200 border-border-custom hover:border-gold-dim"
                                        }`}
                                    >
                                        ₹{amt}
                                    </button>
                                );
                            })}
                        </div>
                        <input
                            type="number"
                            min="0.01"
                            step="any"
                            inputMode="decimal"
                            value={sharedAmount}
                            onChange={(e) => applySharedAmount(e.target.value)}
                            placeholder="Custom amount for ticked people"
                            className="w-full bg-surface-2 border border-border-custom rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#666] outline-none focus:border-gold transition-colors"
                        />
                    </div>

                    {/* Per-person amount overrides */}
                    {selectedPeople.length > 0 && (
                        <div className="mb-4 bg-surface-2/60 border border-border-custom rounded-xl p-3 space-y-2">
                            <div className="text-[10px] font-semibold text-[#8A8A8A] uppercase tracking-wider">
                                Amount per person
                            </div>
                            {selectedPeople.map((person) => (
                                <div
                                    key={person.id}
                                    className="flex items-center justify-between gap-3"
                                >
                                    <span className="text-xs font-semibold text-white truncate">
                                        {person.name}
                                    </span>
                                    <div className="relative w-28 flex-shrink-0">
                                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#8A8A8A]">
                                            ₹
                                        </span>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="any"
                                            inputMode="decimal"
                                            value={customAmounts[person.id] ?? ""}
                                            onChange={(e) =>
                                                handlePerPersonAmount(person.id, e.target.value)
                                            }
                                            placeholder="0"
                                            className="w-full bg-surface-card border border-border-custom rounded-lg pl-6 pr-2.5 py-1.5 text-xs font-semibold text-white text-right outline-none focus:border-gold"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Reason Input */}
                    <div className="mb-4">
                        <label className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider mb-2 block">
                            Reason
                        </label>
                        <input
                            type="text"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Write a reason (e.g. Chai, Auto, Lunch)"
                            className="w-full bg-surface-2 border border-border-custom rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#666] outline-none focus:border-gold transition-colors"
                        />
                    </div>

                    {/* Local Date */}
                    <div className="mb-5">
                        <label className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider mb-2 block">
                            Date
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-surface-2 border border-border-custom rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold transition-colors [color-scheme:dark]"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            disabled={addEntriesMutation.isPending}
                            onClick={() => handleQuickSubmit("GAVE")}
                            className="inline-flex items-center justify-center gap-2 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-[#0F0F0F] font-bold text-sm py-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <ArrowUpRight size={17} />
                            <span>You gave</span>
                        </button>
                        <button
                            type="button"
                            disabled={addEntriesMutation.isPending}
                            onClick={() => handleQuickSubmit("GOT")}
                            className="inline-flex items-center justify-center gap-2 bg-red-500/15 border border-red-500/40 text-red-300 hover:bg-red-500 hover:text-white font-bold text-sm py-3 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <ArrowDownLeft size={17} />
                            <span>You got</span>
                        </button>
                    </div>
                </section>

                {/* People List */}
                <section className="lg:col-span-6 bg-surface-card border border-border-custom rounded-2xl p-4 sm:p-5 h-fit">
                    <div className="flex items-center justify-between mb-3.5">
                        <h2 className="text-sm font-bold text-white">People</h2>
                        <span className="text-[11px] text-[#8A8A8A]">
                            Tap a person for history
                        </span>
                    </div>

                    {loadingPeople ? (
                        <div className="text-center py-10 text-xs text-[#8A8A8A]">
                            Loading Guild Dues...
                        </div>
                    ) : people.length === 0 ? (
                        <div className="text-center py-12 flex flex-col items-center justify-center">
                            <div className="w-12 h-12 rounded-2xl bg-surface-2 border border-border-custom flex items-center justify-center text-gold mb-3">
                                <Users size={22} />
                            </div>
                            <div className="text-sm font-bold text-white">
                                No one in Guild Dues yet
                            </div>
                            <p className="text-xs text-[#8A8A8A] mt-1 max-w-xs">
                                Add someone by name or accept a friend request to start tracking.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {people.map((person) => {
                                const bal = Number(person.balance || 0);
                                return (
                                    <button
                                        key={person.id}
                                        type="button"
                                        onClick={() => setActivePersonId(person.id)}
                                        className="w-full flex items-center justify-between gap-3 bg-surface-2 border border-border-custom hover:border-gold-dim rounded-xl p-3.5 text-left transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold/25 to-amber-700/25 border border-gold-dim flex items-center justify-center text-xs font-bold text-gold flex-shrink-0">
                                                {getInitials(person.name)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-white truncate">
                                                        {person.name}
                                                    </span>
                                                    {person.friend && (
                                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gold/15 text-gold border border-gold-dim/60 flex-shrink-0">
                                                            Friend
                                                        </span>
                                                    )}
                                                </div>
                                                <div className={`text-xs font-semibold mt-0.5 ${getBalanceColor(bal)}`}>
                                                    {getBalanceLabel(bal)}
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-[#666] flex-shrink-0" />
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            {/* Person History Modal / Sheet */}
            {activePersonId !== null && (
                <div
                    className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
                    onClick={() => setActivePersonId(null)}
                >
                    <div
                        className="w-full sm:max-w-lg max-h-[88vh] bg-surface-card border border-border-custom rounded-t-3xl sm:rounded-2xl flex flex-col shadow-dark overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-4 sm:p-5 border-b border-border-custom flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="text-lg font-extrabold text-white truncate">
                                    {history?.person?.name || "History"}
                                </h3>
                                {history?.person && (
                                    <p
                                        className={`text-xs font-semibold mt-0.5 ${getBalanceColor(
                                            history.person.balance
                                        )}`}
                                    >
                                        {getBalanceLabel(history.person.balance)}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setActivePersonId(null)}
                                className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-white hover:bg-surface-2 cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Settle Up Bar */}
                        {history?.person && Number(history.person.balance) !== 0 && (
                            <div className="px-4 sm:px-5 py-3 bg-surface-2/70 border-b border-border-custom flex items-center justify-between gap-3">
                                <span className="text-xs text-zinc-300">
                                    Bring balance to ₹0 with one entry
                                </span>
                                <button
                                    type="button"
                                    disabled={addEntriesMutation.isPending}
                                    onClick={() => handleSettleUp(history.person)}
                                    className="bg-gold text-[#0F0F0F] hover:bg-amber-400 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
                                >
                                    Settle up
                                </button>
                            </div>
                        )}

                        {/* History List */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
                            {loadingHistory ? (
                                <div className="text-center py-8 text-xs text-[#8A8A8A]">
                                    Loading history...
                                </div>
                            ) : !history?.entries?.length ? (
                                <div className="text-center py-10 text-xs text-[#666]">
                                    No entries yet with {history?.person?.name || "this person"}.
                                </div>
                            ) : (
                                history.entries.map((entry) => {
                                    const gave = entry.type === "GAVE";
                                    const running = Number(entry.runningBalance || 0);
                                    return (
                                        <div
                                            key={entry.id}
                                            className="bg-surface-2 border border-border-custom rounded-xl p-3 flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div
                                                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                                        gave
                                                            ? "bg-emerald-500/15 text-emerald-400"
                                                            : "bg-red-500/15 text-red-400"
                                                    }`}
                                                >
                                                    {gave ? (
                                                        <ArrowUpRight size={15} />
                                                    ) : (
                                                        <ArrowDownLeft size={15} />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-white truncate">
                                                        {gave ? "You gave" : "You got"} · {entry.reason}
                                                    </div>
                                                    <div className="text-[11px] text-[#8A8A8A] mt-0.5">
                                                        {entry.date} · Bal:{" "}
                                                        <span className={getBalanceColor(running)}>
                                                            {running === 0
                                                                ? "₹0"
                                                                : `${running > 0 ? "+" : "-"}${formatINR(
                                                                      running
                                                                  )}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2.5 flex-shrink-0">
                                                <span
                                                    className={`text-sm font-extrabold ${
                                                        gave ? "text-emerald-400" : "text-red-400"
                                                    }`}
                                                >
                                                    {formatINR(entry.amount)}
                                                </span>
                                                <button
                                                    type="button"
                                                    title="Delete entry"
                                                    disabled={deleteEntryMutation.isPending}
                                                    onClick={() => deleteEntryMutation.mutate(entry.id)}
                                                    className="p-1.5 rounded-lg text-[#666] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
