import { useCallback, useEffect, useMemo, useState } from "react";
import axiosInstance from "../functions/axiosInstance";
import formatDate from "../functions/formatDate";
import {
  LuCalendar,
  LuClock,
  LuIndianRupee,
  LuRefreshCw,
  LuTrash2,
} from "react-icons/lu";
import useUserStore from "../store/useUserStore";
import { toast } from "react-toastify";
import { TransactionSkeleton } from "../Skeletons/TransactionSkeleton";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  GlassCard,
  Select,
  TableContainer,
  TableHeader,
  TableRow,
} from "./ui";

const TransactionsHistory = ({
  accountId,
  accountType,
  accountMembers = [],
  paymentEvent,
  onMonthChange,
  selectedMonth: externalSelectedMonth,
  onSelectMonth: externalOnSelectMonth,
  onRefresh,
}) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [internalSelectedMonth, setInternalSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const activeSelectedMonth =
    externalSelectedMonth !== undefined
      ? externalSelectedMonth
      : internalSelectedMonth;

  const handleSelectMonth = (val) => {
    if (externalOnSelectMonth) {
      externalOnSelectMonth(val);
    } else {
      setInternalSelectedMonth(val);
    }
  };

  const user = useUserStore((u) => u.user);

  const { availableMonths, filteredTransactions } = useMemo(() => {
    const monthMap = new Map();
    const fullMonthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const shortMonthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const now = new Date();
    const currKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    monthMap.set(currKey, {
      key: currKey,
      label: `${shortMonthNames[now.getMonth()]} ${now.getFullYear()}`,
      fullName: `${fullMonthNames[now.getMonth()]} ${now.getFullYear()}`,
      year: now.getFullYear(),
      month: now.getMonth(),
    });

    transactions.forEach((tx) => {
      if (!tx.date) return;
      const d = new Date(tx.date);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!monthMap.has(key)) {
        monthMap.set(key, {
          key,
          label: `${shortMonthNames[d.getMonth()]} ${d.getFullYear()}`,
          fullName: `${fullMonthNames[d.getMonth()]} ${d.getFullYear()}`,
          year: d.getFullYear(),
          month: d.getMonth(),
        });
      }
    });

    const sorted = Array.from(monthMap.values()).sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return b.month - a.month;
    });

    const filtered = transactions.filter((tx) => {
      if (!tx.date) return false;
      const d = new Date(tx.date);
      if (isNaN(d.getTime())) return false;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return key === activeSelectedMonth;
    });

    return { availableMonths: sorted, filteredTransactions: filtered };
  }, [transactions, activeSelectedMonth]);

  const monthSpend = useMemo(() => {
    return filteredTransactions.reduce(
      (sum, tx) => sum + (Number(tx.amount) || 0),
      0,
    );
  }, [filteredTransactions]);

  useEffect(() => {
    if (onMonthChange && availableMonths.length > 0) {
      const active =
        availableMonths.find((m) => m.key === activeSelectedMonth) ||
        availableMonths[0];
      if (active) {
        onMonthChange({
          monthKey: active.key,
          monthLabel: active.label,
          monthName: active.fullName || active.label,
          totalSpend: monthSpend,
          totalTransactions: filteredTransactions.length,
        });
      }
    }
  }, [
    activeSelectedMonth,
    monthSpend,
    filteredTransactions.length,
    availableMonths,
    onMonthChange,
  ]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setTransactions([]);
    setError("");
    try {
      const { data } = await axiosInstance.get(
        `${import.meta.env.VITE_BACKEND_URL}/payment`,
        {
          params: { accountId },
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      setTransactions([...(data || [])]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch transactions.");
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (accountId) fetchTransactions();

    const handler = () => {
      fetchTransactions();
    };
    window.addEventListener("paymentUpdate", handler);

    return () => {
      window.removeEventListener("paymentUpdate", handler);
    };
  }, [accountId, fetchTransactions]);

  const handleDelete = async (transactionId) => {
    if (!window.confirm("Are you sure you want to delete this transaction?"))
      return;
    setDeletingId(transactionId);
    try {
      await axiosInstance.delete(
        `${import.meta.env.VITE_BACKEND_URL}/payment/delete`,
        {
          params: {
            accountId,
            paymentId: transactionId,
          },
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      toast.success("Transaction deleted successfully.");
      window.dispatchEvent(paymentEvent);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to delete transaction.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <TableContainer>
        <div className="px-6 py-4 border-b sense-divider flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-ink">Transactions</h2>
        </div>
        <div className="p-5 space-y-3">
          <TransactionSkeleton />
          <TransactionSkeleton />
          <TransactionSkeleton />
        </div>
      </TableContainer>
    );
  }

  if (error) {
    return (
      <GlassCard padding="md">
        <div className="flex items-center gap-3 rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3">
          <Badge variant="pink">!</Badge>
          <p className="text-[13px] font-medium text-error-text">{error}</p>
        </div>
      </GlassCard>
    );
  }

  if (!transactions.length) {
    return (
      <GlassCard padding="md">
        <EmptyState
          icon={LuIndianRupee}
          title="No transactions found."
          description="Transactions will appear here once added."
        />
      </GlassCard>
    );
  }

  return (
    <TableContainer>
      {/* Header */}
      <div className="px-5 sm:px-6 py-4 border-b sense-divider flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[16px] font-semibold text-ink">Transactions</h2>
          {onRefresh && (
            <Button
              variant="icon"
              size="sm"
              onClick={onRefresh}
              title="Refresh Transactions"
              aria-label="Refresh transactions"
            >
              <LuRefreshCw className="w-4 h-4 text-accent" strokeWidth={1.65} />
            </Button>
          )}
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          {availableMonths.length > 0 && (
            <Select
              leadingIcon={LuCalendar}
              value={activeSelectedMonth}
              onChange={(e) => handleSelectMonth(e.target.value)}
              aria-label="Filter transactions by month"
              selectClassName="!py-1.5 !min-h-9 text-[12px]"
            >
              {availableMonths.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </Select>
          )}

          <Badge variant="lavender">
            {filteredTransactions.length}{" "}
            {filteredTransactions.length === 1 ? "entry" : "entries"}
          </Badge>
        </div>
      </div>

      {/* Table Header - Desktop */}
      <TableHeader
        className={`hidden sm:grid ${
          accountType === "personal" ? "grid-cols-4" : "grid-cols-6"
        } gap-4 px-6 py-3`}
      >
        {accountType !== "personal" && <div>Paid By</div>}
        <div>Amount</div>
        <div>Where</div>
        <div>Date &amp; Time</div>
        {accountType !== "personal" && <div>Member Expenses</div>}
        <div className="text-center">Action</div>
      </TableHeader>

      {/* Transaction List */}
      <div className="divide-y sense-divider">
        {filteredTransactions.length === 0 && (
          <EmptyState
            icon={LuCalendar}
            title="No transactions for this month."
            description="Select a different month or add a new expense."
            className="py-10"
          />
        )}

        {filteredTransactions.map((tx, idx) => (
          <TableRow key={tx._id || idx}>
            {/* Desktop View */}
            <div
              className={`hidden sm:grid ${
                accountType === "personal" ? "sm:grid-cols-4" : "sm:grid-cols-6"
              } gap-4 px-6 py-3.5 items-center`}
            >
              {accountType !== "personal" && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={tx.paidBy} size="sm" tone="peach" />
                  <span className="font-medium text-ink text-[13px] truncate">
                    {tx.paidBy}
                  </span>
                </div>
              )}

              <div>
                <Badge variant="mint" className="text-[12px] font-semibold">
                  ₹{tx.amount}
                </Badge>
              </div>

              <div className="text-ink font-medium text-[14px] truncate min-w-0">
                {tx.where}
              </div>

              <div className="flex items-center gap-1.5 text-muted text-[12px] min-w-0">
                <LuClock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                <span className="truncate">{formatDate(tx.date)}</span>
              </div>

              {accountType !== "personal" && (
                <div>
                  {tx.memberExpenses && tx.memberExpenses.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {tx.memberExpenses.map((expense, expenseIdx) => {
                        const memberName =
                          typeof expense === "object" && expense !== null && expense.member
                            ? expense.member
                            : accountType === "shared" && accountMembers[expenseIdx]
                            ? accountMembers[expenseIdx]
                            : `M${expenseIdx + 1}`;
                        const expAmount =
                          typeof expense === "object" && expense !== null
                            ? expense.amount
                            : expense;

                        return (
                          <Badge key={expenseIdx} variant="sky">
                            <span className="truncate max-w-20">{memberName}</span>
                            <span className="font-semibold">₹{expAmount}</span>
                          </Badge>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-muted text-[11px] italic">
                      No expenses
                    </span>
                  )}
                </div>
              )}

              <div className="flex justify-center">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(tx._id)}
                  disabled={
                    deletingId === tx._id || user?.userName !== tx.paidBy
                  }
                  loading={deletingId === tx._id}
                  title="Delete Transaction"
                  aria-label="Delete Transaction"
                  className="!px-2.5 !min-w-9"
                >
                  <LuTrash2 className="w-4 h-4" strokeWidth={1.65} />
                </Button>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="sm:hidden p-4">
              <div className="flex items-start gap-3">
                {accountType !== "personal" ? (
                  <Avatar name={tx.paidBy} size="md" tone="peach" />
                ) : (
                  <Avatar size="md" tone="mint">
                    <LuIndianRupee className="w-4 h-4 text-ink" strokeWidth={1.75} />
                  </Avatar>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    {accountType !== "personal" && (
                      <span className="font-medium text-ink text-[13px] truncate">
                        {tx.paidBy}
                      </span>
                    )}
                    <Badge variant="mint" className="ml-auto shrink-0 font-semibold">
                      ₹{tx.amount}
                    </Badge>
                  </div>

                  <p className="font-semibold text-ink text-[15px] my-1.5">
                    {tx.where}
                  </p>

                  {accountType !== "personal" &&
                    tx.memberExpenses &&
                    tx.memberExpenses.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 my-2">
                        {tx.memberExpenses.map((expense, expenseIdx) => {
                          const memberName =
                            typeof expense === "object" && expense !== null && expense.member
                              ? expense.member
                              : accountType === "shared" && accountMembers[expenseIdx]
                              ? accountMembers[expenseIdx]
                              : `M${expenseIdx + 1}`;
                          const expAmount =
                            typeof expense === "object" && expense !== null
                              ? expense.amount
                              : expense;

                          return (
                            <Badge key={expenseIdx} variant="sky">
                              <span>{memberName}</span>
                              <span className="font-semibold">₹{expAmount}</span>
                            </Badge>
                          );
                        })}
                      </div>
                    )}

                  <div className="flex items-center gap-1.5 text-[11px] text-muted mt-2">
                    <LuClock className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{formatDate(tx.date)}</span>
                  </div>
                </div>

                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(tx._id)}
                  disabled={
                    deletingId === tx._id || user?.userName !== tx.paidBy
                  }
                  loading={deletingId === tx._id}
                  title="Delete Transaction"
                  aria-label="Delete Transaction"
                  className="!px-2.5 !min-w-9 shrink-0 self-center"
                >
                  <LuTrash2 className="w-4 h-4" strokeWidth={1.65} />
                </Button>
              </div>
            </div>
          </TableRow>
        ))}
      </div>
    </TableContainer>
  );
};

export default TransactionsHistory;
