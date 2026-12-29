import { Trash2 } from "lucide-react";
import CategoryStamp from "./CategoryStamp.jsx";
import MoneyText from "./MoneyText.jsx";
import { getCategoryStamp, XP_EXPENSE_ADDED } from "@/lib/guild.js";

// Single ruled line in the account book ledger
export default function LedgerRow({
  expense,
  struck = false,
  onDelete,
  showDelete = false,
  deleting = false,
}) {
  const meta = getCategoryStamp(expense.category);
  const formattedDate = expense.date
    ? new Date(expense.date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "";

  return (
    <div
      className="py-3 border-b flex items-start sm:items-center gap-2.5 sm:gap-3 animate-guild-fade"
      style={{
        borderColor: "var(--rule)",
        opacity: struck ? 0.85 : 1,
      }}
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
            className={`text-sm truncate ${struck ? "line-through" : ""}`}
            style={{
              color: struck ? "var(--ink-soft)" : "var(--ink)",
              fontFamily: "var(--font-body)",
            }}
          >
            {expense.note || meta.label}
          </span>
          <CategoryStamp category={expense.category} seed={expense.id} />
        </div>

        {struck && (
          <p
            className="text-xs italic mt-0.5"
            style={{
              color: "var(--guild-red)",
              fontFamily: "var(--font-body)",
            }}
          >
            Struck from the book · {XP_EXPENSE_ADDED} XP taken back
          </p>
        )}
      </div>

      <MoneyText
        amount={expense.amount}
        className={`text-sm shrink-0 ${struck ? "line-through" : ""}`}
        style={{ color: struck ? "var(--ink-soft)" : "var(--ink)" }}
      />

      {showDelete && !struck && (
        <button
          type="button"
          onClick={() => onDelete?.(expense)}
          disabled={deleting}
          aria-label={`Strike ${expense.note || meta.label} from the book`}
          className="ml-1 min-w-[36px] min-h-[36px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-[2px] border border-transparent hover:border-[var(--guild-red)] cursor-pointer transition-colors disabled:opacity-40"
          style={{ color: "var(--ink-soft)" }}
          title="Strike from the book"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
