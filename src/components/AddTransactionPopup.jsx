import { useState, useEffect } from "react";
import {
  LuIndianRupee,
  LuPencil,
  LuUser,
  LuUsers,
} from "react-icons/lu";
import useUserStore from "../store/useUserStore";
import axiosInstance from "../functions/axiosInstance";
import {
  blockNonWholeNumberKey,
  blockNonWholeNumberPaste,
  sanitizeWholeNumber,
} from "../functions/numberInput";
import { toast } from "react-toastify";
import {
  Avatar,
  Button,
  Checkbox,
  GlassCard,
  Input,
  Modal,
  Orb,
} from "./ui";

const AddTransactionPopup = ({
  isOpen,
  onClose,
  accountMembers = [],
  accountId,
  accountType,
}) => {
  const user = useUserStore((u) => u.user);
  const [formData, setFormData] = useState({
    amount: "0",
    where: "",
  });
  const [memberAmounts, setMemberAmounts] = useState(() =>
    accountMembers.map(() => ""),
  );
  const [excludedMembers, setExcludedMembers] = useState(() =>
    accountMembers.map(() => false),
  );
  const [error, setError] = useState("");
  const [equalSplit, setEqualSplit] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMemberAmounts(accountMembers.map(() => ""));
    setExcludedMembers(accountMembers.map(() => false));
    setEqualSplit(false);
  }, [accountMembers]);

  const clearForm = (status) => {
    setFormData({
      amount: "0",
      where: "",
    });
    setMemberAmounts(accountMembers.map(() => ""));
    setExcludedMembers(accountMembers.map(() => false));
    setEqualSplit(false);
    setError("");
    onClose(status);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const transactionAmount = Number(formData.amount);
    if (
      !formData.amount ||
      !Number.isInteger(transactionAmount) ||
      transactionAmount <= 0
    ) {
      setError("Please enter a valid whole number amount greater than ₹0.");
      return;
    }

    if (transactionAmount > 100000) {
      setError("Transaction amount cannot exceed ₹1,00,000.");
      return;
    }

    if (accountType === "shared") {
      const parsedMembers = memberAmounts.map((val) => Number(val || 0));
      if (parsedMembers.some((amt) => !Number.isInteger(amt) || amt < 0)) {
        setError("Member amounts must be non-negative whole numbers.");
        return;
      }

      const total = parsedMembers.reduce((sum, amt) => sum + amt, 0);

      if (total !== transactionAmount) {
        setError(
          `Total of member amounts (₹${total}) must equal the transaction amount (₹${transactionAmount})`,
        );
        return;
      }
    }

    setError("");
    setLoading(true);
    try {
      await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/payment/add`,
        {
          accountId,
          where: formData.where,
          paidBy: user.userName,
          amount: formData.amount,
          memberExpenses:
            accountType === "shared"
              ? accountMembers.map((member, idx) => ({
                  member: member,
                  amount: Number(memberAmounts[idx] || 0),
                }))
              : [{ member: user?.userName, amount: Number(formData.amount) }],
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        },
      );
      clearForm(true);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message?.[0]?.msg ||
        err.response?.data?.message ||
        "Failed to add transaction.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === "amount") {
      const sanitized = sanitizeWholeNumber(value);
      value =
        sanitized !== "" && Number(sanitized) > 100000 ? "100000" : sanitized;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "amount" && equalSplit) {
      const transactionAmount = Number(value);
      if (transactionAmount > 0 && accountMembers.length > 0) {
        const includedMembers = excludedMembers.filter(
          (excluded) => !excluded,
        ).length;
        if (includedMembers === 0) return;

        const equalValue = Math.floor(transactionAmount / includedMembers);
        let amountsArr = Array(accountMembers.length).fill("0");
        let remainder = transactionAmount - equalValue * includedMembers;

        let distributedCount = 0;
        for (let i = 0; i < accountMembers.length; i++) {
          if (!excludedMembers[i]) {
            amountsArr[i] = equalValue.toString();
            if (distributedCount < remainder) {
              amountsArr[i] = (equalValue + 1).toString();
              distributedCount++;
            }
          }
        }
        setMemberAmounts(amountsArr);
      } else {
        setMemberAmounts((prev) =>
          prev.map((amt, idx) => (excludedMembers[idx] ? "0" : "")),
        );
      }
    }
  };

  const handleMemberAmountChange = (idx, value) => {
    const sanitized = sanitizeWholeNumber(value);
    setMemberAmounts((prev) => {
      const arr = [...prev];
      arr[idx] = sanitized;
      return arr;
    });
  };

  const handleMemberExcludeChange = (idx, checked) => {
    setExcludedMembers((prev) => {
      const arr = [...prev];
      arr[idx] = checked;
      return arr;
    });

    if (checked) {
      setMemberAmounts((prev) => {
        const arr = [...prev];
        arr[idx] = "0";
        return arr;
      });

      if (equalSplit && formData.amount) {
        const transactionAmount = Number(formData.amount);
        const newExcludedMembers = [...excludedMembers];
        newExcludedMembers[idx] = true;
        const includedCount = newExcludedMembers.filter(
          (excluded) => !excluded,
        ).length;

        if (transactionAmount > 0 && includedCount > 0) {
          const equalValue = Math.floor(transactionAmount / includedCount);
          let amountsArr = Array(accountMembers.length).fill("0");
          let remainder = transactionAmount - equalValue * includedCount;

          let distributedCount = 0;
          for (let i = 0; i < accountMembers.length; i++) {
            if (!newExcludedMembers[i]) {
              amountsArr[i] = equalValue.toString();
              if (distributedCount < remainder) {
                amountsArr[i] = (equalValue + 1).toString();
                distributedCount++;
              }
            }
          }
          setMemberAmounts(amountsArr);
        }
      }
    } else {
      if (equalSplit && formData.amount) {
        const transactionAmount = Number(formData.amount);
        const newExcludedMembers = [...excludedMembers];
        newExcludedMembers[idx] = false;
        const includedCount = newExcludedMembers.filter(
          (excluded) => !excluded,
        ).length;

        if (transactionAmount > 0 && includedCount > 0) {
          const equalValue = Math.floor(transactionAmount / includedCount);
          let amountsArr = Array(accountMembers.length).fill("0");
          let remainder = transactionAmount - equalValue * includedCount;

          let distributedCount = 0;
          for (let i = 0; i < accountMembers.length; i++) {
            if (!newExcludedMembers[i]) {
              amountsArr[i] = equalValue.toString();
              if (distributedCount < remainder) {
                amountsArr[i] = (equalValue + 1).toString();
                distributedCount++;
              }
            }
          }
          setMemberAmounts(amountsArr);
        }
      }
    }
  };

  const handleEqualSplitChange = (e) => {
    const checked = e.target.checked;
    setEqualSplit(checked);
    if (checked && accountMembers.length > 0 && formData.amount) {
      const transactionAmount = Number(formData.amount);
      if (transactionAmount > 0) {
        const includedMembers = excludedMembers.filter(
          (excluded) => !excluded,
        ).length;
        if (includedMembers === 0) return;

        const equalValue = Math.floor(transactionAmount / includedMembers);
        let amountsArr = Array(accountMembers.length).fill("0");
        let remainder = transactionAmount - equalValue * includedMembers;

        let distributedCount = 0;
        for (let i = 0; i < accountMembers.length; i++) {
          if (!excludedMembers[i]) {
            amountsArr[i] = equalValue.toString();
            if (distributedCount < remainder) {
              amountsArr[i] = (equalValue + 1).toString();
              distributedCount++;
            }
          }
        }
        setMemberAmounts(amountsArr);
      }
    } else if (!checked) {
      setMemberAmounts((prev) =>
        prev.map((amt, idx) => (excludedMembers[idx] ? "0" : "")),
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => clearForm(false)}
      title="Add Transaction"
      subtitle="Log a new expense"
      icon={<Orb size="md" />}
      maxWidth="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => clearForm(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-transaction-form"
            variant="accent"
            loading={loading}
          >
            {loading ? "Adding..." : "Add Transaction"}
          </Button>
        </div>
      }
    >
      <form id="add-transaction-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Paid By"
          labelIcon={LuUser}
          type="text"
          name="paidBy"
          disabled={true}
          value={user?.userName || ""}
          onChange={handleChange}
          required
        />

        <Input
          label="Amount"
          labelIcon={LuIndianRupee}
          leadingText="₹"
          type="number"
          name="amount"
          min="1"
          max="100000"
          step="1"
          value={formData.amount}
          onChange={handleChange}
          placeholder="0 - 100,000"
          required
        />

        <Input
          label="Where"
          labelIcon={LuPencil}
          type="text"
          name="where"
          value={formData.where}
          onChange={handleChange}
          placeholder="What was this expense for?"
          required
        />

        {accountType === "shared" && (
          <div className="pt-1">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink pl-1">
                <LuUsers className="w-4 h-4 text-muted" strokeWidth={1.6} />
                Member Amounts
              </span>
              <Checkbox
                id="equal-split"
                checked={equalSplit}
                onChange={handleEqualSplitChange}
                label="Split equally"
              />
            </div>

            <GlassCard variant="weak" padding="sm" className="space-y-2.5">
              {accountMembers.map((member, idx) => (
                <div
                  key={member}
                  className={`flex items-center gap-3 px-3 py-2 rounded-tile border border-glass-border transition-opacity duration-200 ${
                    excludedMembers[idx]
                      ? "opacity-45 bg-glass-weak"
                      : "bg-[var(--surface-white)]/60"
                  }`}
                >
                  <Checkbox
                    id={`exclude-${idx}`}
                    checked={!excludedMembers[idx]}
                    onChange={(e) =>
                      handleMemberExcludeChange(idx, !e.target.checked)
                    }
                    aria-label={`Include ${member}`}
                  />
                  <Avatar name={member} size="sm" tone="peach" />
                  <span className="flex-1 text-ink font-medium text-[13px] truncate">
                    {member}
                  </span>
                  <div className="relative shrink-0 w-24">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted text-[12px]">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={memberAmounts[idx]}
                      onKeyDown={blockNonWholeNumberKey}
                      onPaste={blockNonWholeNumberPaste}
                      onChange={(e) =>
                        handleMemberAmountChange(idx, e.target.value)
                      }
                      className="sense-input w-full min-h-9 pl-7 pr-3 py-1.5 rounded-pill border border-glass-border bg-glass-weak text-right text-[13px] font-semibold text-ink placeholder:text-muted disabled:opacity-50 disabled:cursor-not-allowed"
                      placeholder="0"
                      disabled={equalSplit || excludedMembers[idx]}
                      required
                    />
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-error-text text-[12px] font-medium text-center"
          >
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default AddTransactionPopup;
