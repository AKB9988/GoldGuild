import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api.js";
import { BookSpread } from "@/components/guild/PageShell.jsx";
import MemberCrest from "@/components/guild/MemberCrest.jsx";
import WaxSeal from "@/components/guild/WaxSeal.jsx";
import { getRankInfo, RANK_TIERS } from "@/lib/guild.js";

const SEAL_LEGEND = [
  { streak: 3, label: "1–6 days", desc: "Brown wax" },
  { streak: 7, label: "7–29 days", desc: "Guild red" },
  { streak: 30, label: "30–99 days", desc: "Gold seal" },
  { streak: 100, label: "100+ days", desc: "Black with gold ring" },
];

export default function Leaderboard() {
  const qc = useQueryClient();
  const currentUser = (localStorage.getItem("username") || "").toLowerCase();

  const [inviteUsername, setInviteUsername] = useState("");
  const [feedback, setFeedback] = useState(null);

  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => (await api.get("/api/gamification/leaderboard")).data,
  });

  const { data: pendingRequests = [] } = useQuery({
    queryKey: ["friends-pending"],
    queryFn: async () => (await api.get("/api/friends/pending")).data,
  });

  const sendInvite = useMutation({
    mutationFn: async (username) =>
      (await api.post("/api/friends/request", { username })).data,
    onSuccess: async () => {
      setInviteUsername("");
      setFeedback({ type: "ok", text: "Invitation sealed and sent." });
      await qc.invalidateQueries({ queryKey: ["friends-pending"] });
      setTimeout(() => setFeedback(null), 3500);
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || "Could not send invitation.",
      });
    },
  });

  const acceptInvite = useMutation({
    mutationFn: async (id) => (await api.put(`/api/friends/${id}/accept`)).data,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["friends"] }),
        qc.invalidateQueries({ queryKey: ["friends-pending"] }),
        qc.invalidateQueries({ queryKey: ["dues-people"] }),
      ]);
    },
  });

  const rejectInvite = useMutation({
    mutationFn: async (id) => (await api.put(`/api/friends/${id}/reject`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["friends-pending"] }),
  });

  const handleInvite = (e) => {
    e.preventDefault();
    const trimmed = inviteUsername.trim();
    if (!trimmed) {
      setFeedback({ type: "error", text: "Enter a member's username first." });
      return;
    }
    sendInvite.mutate(trimmed);
  };

  const mainPage = (
    <div>
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-4 guild-double-rule flex-wrap">
        <h1 className="text-2xl sm:text-3xl leading-none" style={{ color: "var(--ink)" }}>
          Guild roster
        </h1>
        <span className="text-xs italic" style={{ color: "var(--ink-soft)" }}>
          {leaderboard.length} {leaderboard.length === 1 ? "member" : "members"}
        </span>
      </div>

      {isLoading ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          Reading the roster…
        </p>
      ) : leaderboard.length === 0 ? (
        <p className="py-10 text-sm italic" style={{ color: "var(--ink-soft)" }}>
          No members listed yet. Seal your first entry to appear on the roster.
        </p>
      ) : (
        <ol className="space-y-2">
          {leaderboard.map((member) => {
            const isMe = String(member.username || "").toLowerCase() === currentUser;
            const rankInfo = getRankInfo(member.xp);
            const streak = member.streakCount ?? 0;

            return (
              <li
                key={`${member.rank}-${member.username}`}
                className="flex items-center gap-3 px-3 sm:px-4 py-3 rounded-[2px] border"
                style={{
                  backgroundColor: isMe ? "var(--parchment-dark)" : "transparent",
                  borderColor: isMe ? "var(--ink)" : "var(--rule)",
                  borderWidth: isMe ? "1.5px" : "1px",
                }}
              >
                <span
                  className="w-7 text-center text-base shrink-0"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 600,
                    color: "var(--ink-soft)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {member.rank}
                </span>

                <MemberCrest name={member.username} size={40} highlight={isMe} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-base truncate leading-tight"
                      style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                    >
                      {member.username}
                    </span>
                    {isMe && (
                      <span
                        className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 border rounded-[2px]"
                        style={{
                          fontFamily: "var(--font-display)",
                          color: "var(--ink)",
                          borderColor: "var(--ink)",
                        }}
                      >
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>
                    {rankInfo.rank}
                  </div>
                </div>

                <WaxSeal streak={streak} size={38} />

                <div
                  className="text-right shrink-0 min-w-[68px]"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    color: "var(--ink)",
                  }}
                >
                  <span className="text-sm">{Number(member.xp || 0).toLocaleString("en-IN")}</span>
                  <span className="text-[10px] ml-1" style={{ color: "var(--ink-soft)" }}>
                    XP
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );

  const sidePage = (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="text-xl pb-2 mb-3 border-b"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink)",
            borderColor: "var(--rule)",
          }}
        >
          Wax seal legend
        </h2>
        <ul className="space-y-2.5">
          {SEAL_LEGEND.map((item) => (
            <li key={item.label} className="flex items-center gap-3">
              <WaxSeal streak={item.streak} size={32} />
              <div>
                <div
                  className="text-sm leading-tight"
                  style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
                >
                  {item.label}
                </div>
                <div className="text-xs" style={{ color: "var(--ink-soft)" }}>
                  {item.desc}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
        <h2
          className="text-xl pb-2 mb-3 border-b"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink)",
            borderColor: "var(--rule)",
          }}
        >
          Guild ranks
        </h2>
        <ul className="space-y-1.5 text-sm">
          {RANK_TIERS.map((tier, index) => {
            const next = RANK_TIERS[index + 1];
            const range = next
              ? `${tier.minXp.toLocaleString("en-IN")} – ${(next.minXp - 1).toLocaleString("en-IN")} XP`
              : `${tier.minXp.toLocaleString("en-IN")}+ XP`;
            return (
              <li key={tier.name} className="flex items-baseline justify-between gap-2">
                <span style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}>
                  {tier.name}
                </span>
                <span
                  className="text-xs"
                  style={{
                    color: "var(--ink-soft)",
                    fontFamily: "var(--font-body)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {range}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <form
        onSubmit={handleInvite}
        className="pt-4 border-t space-y-3"
        style={{ borderColor: "var(--rule)" }}
        noValidate
      >
        <h3
          className="text-lg"
          style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
        >
          Invite a friend
        </h3>
        <div>
          <label
            htmlFor="invite-username"
            className="block text-xs uppercase tracking-[0.12em] mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Member username
          </label>
          <input
            id="invite-username"
            type="text"
            value={inviteUsername}
            onChange={(e) => setInviteUsername(e.target.value)}
            placeholder="Enter username"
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
          disabled={sendInvite.isPending}
          className="guild-btn-ink w-full py-3 min-h-[44px] text-base rounded-[2px] cursor-pointer"
        >
          {sendInvite.isPending ? "Sending…" : "Invite a friend"}
        </button>
      </form>

      {pendingRequests.length > 0 && (
        <div className="pt-4 border-t space-y-2" style={{ borderColor: "var(--rule)" }}>
          <h3
            className="text-sm uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-display)", color: "var(--ink-soft)" }}
          >
            Incoming invites
          </h3>
          {pendingRequests.map((req) => (
            <div
              key={req.friendshipId}
              className="flex items-center justify-between gap-2 p-2.5 rounded-[2px] border"
              style={{
                backgroundColor: "var(--parchment-light)",
                borderColor: "var(--rule)",
              }}
            >
              <span
                className="text-sm truncate"
                style={{ fontFamily: "var(--font-display)", color: "var(--ink)" }}
              >
                {req.username}
              </span>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => acceptInvite.mutate(req.friendshipId)}
                  className="guild-btn-ink text-xs px-2.5 py-1.5 min-h-[34px] rounded-[2px] cursor-pointer"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => rejectInvite.mutate(req.friendshipId)}
                  className="guild-btn-outline text-xs px-2.5 py-1.5 min-h-[34px] rounded-[2px] cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return <BookSpread main={mainPage} side={sidePage} />;
}
