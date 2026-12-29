import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import BountyPoster from "@/components/guild/BountyPoster.jsx";
import MoneyText from "@/components/guild/MoneyText.jsx";
import { getLocalToday } from "@/lib/guild.js";

export default function Goals() {
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 2);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  });
  const [contribAmounts, setContribAmounts] = useState({});
  const [feedback, setFeedback] = useState(null);

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ["goals"],
    queryFn: async () => (await api.get("/api/goals")).data,
  });

  const invalidateGoals = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["goals"] }),
      qc.invalidateQueries({ queryKey: ["gamification-profile"] }),
    ]);

  const createGoalMutation = useMutation({
    mutationFn: async (payload) => (await api.post("/api/goals", payload)).data,
    onSuccess: async () => {
      setName("");
      setTargetAmount("");
      setFeedback({ type: "ok", text: "Bounty pinned to the board." });
      await invalidateGoals();
      setTimeout(() => setFeedback(null), 3000);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not pin bounty.",
      });
    },
  });

  const contributeMutation = useMutation({
    mutationFn: async ({ id, amount }) =>
      (await api.put(`/api/goals/${id}/contribute`, { amount })).data,
    onSuccess: async (_, { id }) => {
      setContribAmounts((prev) => ({ ...prev, [id]: "" }));
      await invalidateGoals();
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not add savings.",
      });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/goals/${id}`);
    },
    onSuccess: invalidateGoals,
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not remove bounty.",
      });
    },
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const parsed = Number(targetAmount);
    if (!name.trim()) {
      setFeedback({ type: "error", text: "Write what you want to save for." });
      return;
    }
    if (!targetAmount || Number.isNaN(parsed) || parsed <= 0) {
      setFeedback({ type: "error", text: "Enter a valid target amount." });
      return;
    }
    createGoalMutation.mutate({
      name: name.trim(),
      targetAmount: parsed,
      deadline: deadline || getLocalToday(),
    });
  };

  const handleContribute = (goalId) => {
    const raw = contribAmounts[goalId];
    const parsed = Number(raw);
    if (!raw || Number.isNaN(parsed) || parsed <= 0) return;
    contributeMutation.mutate({ id: goalId, amount: parsed });
  };

  const stats = useMemo(() => {
    const claimed = goals.filter((g) => g.completed).length;
    const onBoard = goals.length - claimed;
    const captured = goals.reduce((sum, g) => sum + Number(g.currentAmount || 0), 0);
    return { claimed, onBoard, captured };
  }, [goals]);

  const mainPage = (
    <div>
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          Bounty board
        </h1>
        <span className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
          {stats.onBoard} on the board
        </span>
      </div>

      {isLoading ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          Checking the noticeboard…
        </p>
      ) : goals.length === 0 ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          The noticeboard is empty. Pin your first bounty from the side page.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => (
            <BountyPoster key={goal.id} goal={goal}>
              {!goal.completed ? (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="1"
                      step="any"
                      inputMode="decimal"
                      aria-label={`Add gold to ${goal.name}`}
                      placeholder="₹ amount"
                      value={contribAmounts[goal.id] || ""}
                      onChange={(e) =>
                        setContribAmounts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      className="guild-input flex-1 min-w-0 px-2.5 py-1.5 min-h-[38px] text-xs rounded-[2px]"
                    />
                    <button
                      type="button"
                      disabled={contributeMutation.isPending}
                      onClick={() => handleContribute(goal.id)}
                      className="guild-btn-ink px-2.5 py-1.5 min-h-[38px] text-xs rounded-[2px] cursor-pointer shrink-0"
                    >
                      Save
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGoalMutation.mutate(goal.id)}
                    className="text-[11px] self-end underline underline-offset-2 cursor-pointer opacity-70 hover:opacity-100"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    Tear down
                  </button>
                </div>
              ) : (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => deleteGoalMutation.mutate(goal.id)}
                    className="text-[11px] underline underline-offset-2 cursor-pointer opacity-70 hover:opacity-100"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    Remove poster
                  </button>
                </div>
              )}
            </BountyPoster>
          ))}
        </div>
      )}
    </div>
  );

  const sidePage = (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleCreate} className="space-y-3.5" noValidate>
        <h2
          className="text-xl pb-2 border-b"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink)",
            borderColor: "var(--rule)",
          }}
        >
          Post a bounty
        </h2>

        <div>
          <label
            htmlFor="bounty-name"
            className="block text-xs uppercase tracking-[0.12em] mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            What you want
          </label>
          <input
            id="bounty-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New headphones"
            className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
          />
        </div>

        <div>
          <label
            htmlFor="bounty-target"
            className="block text-xs uppercase tracking-[0.12em] mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            How much it will take (₹)
          </label>
          <input
            id="bounty-target"
            type="number"
            min="1"
            step="any"
            inputMode="decimal"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="4000"
            className="guild-input w-full px-3 py-2.5 min-h-[44px] text-base rounded-[2px]"
            style={{ fontWeight: 600 }}
          />
        </div>

        <div>
          <label
            htmlFor="bounty-deadline"
            className="block text-xs uppercase tracking-[0.12em] mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Target date
          </label>
          <input
            id="bounty-deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="guild-input w-full px-3 py-2.5 min-h-[44px] text-sm rounded-[2px]"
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
          disabled={createGoalMutation.isPending}
          className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
        >
          {createGoalMutation.isPending ? "Pinning…" : "Pin it to the board"}
        </button>
      </form>

      <div
        className="pt-4 border-t grid grid-cols-3 gap-2 text-center"
        style={{ borderColor: "var(--rule)" }}
      >
        <div className="p-2 rounded-[2px]" style={{ backgroundColor: "var(--parchment-dark)" }}>
          <div
            className="text-lg leading-none"
            style={{ fontFamily: "var(--font-body)", fontWeight: 600, color: "var(--guild-green)" }}
          >
            {stats.claimed}
          </div>
          <div className="text-[11px] mt-1" style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}>
            Claimed
          </div>
        </div>
        <div className="p-2 rounded-[2px]" style={{ backgroundColor: "var(--parchment-dark)" }}>
          <div
            className="text-lg leading-none"
            style={{ fontFamily: "var(--font-body)", fontWeight: 600, color: "var(--ink)" }}
          >
            {stats.onBoard}
          </div>
          <div className="text-[11px] mt-1" style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}>
            On board
          </div>
        </div>
        <div className="p-2 rounded-[2px]" style={{ backgroundColor: "var(--parchment-dark)" }}>
          <div className="text-sm leading-none truncate">
            <MoneyText amount={stats.captured} style={{ color: "var(--guild-green)" }} />
          </div>
          <div className="text-[11px] mt-1" style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}>
            Captured
          </div>
        </div>
      </div>
    </div>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}
