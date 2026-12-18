import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuCheck,
  LuIndianRupee,
  LuPencil,
  LuUsers,
} from "react-icons/lu";
import { toast } from "react-toastify";
import axiosInstance from "../functions/axiosInstance";
import { sanitizeWholeNumber } from "../functions/numberInput";
import useAccountStore from "../store/useAccountStore";
import useUserStore from "../store/useUserStore";
import {
  Avatar,
  Badge,
  Button,
  Chip,
  GlassCard,
  Input,
  Modal,
  Orb,
} from "./ui";

const roundAmount = (value) => Math.round(Number(value || 0) * 100) / 100;

const formatRupees = (value) =>
  roundAmount(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const RepayPopup = ({
  isOpen,
  onClose,
  accountMembers = [],
  accountId,
}) => {
  const user = useUserStore((u) => u.user);
  const memberOwes = useAccountStore((s) => s.memberOwes);
  const memberNetBalances = useAccountStore((s) => s.memberNetBalances);
  const currentUserName = user?.userName || "";

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasEditedAmount, setHasEditedAmount] = useState(false);
  const wasOpenRef = useRef(false);

  const otherMembers = useMemo(
    () => accountMembers.filter((member) => member && member !== currentUserName),
    [accountMembers, currentUserName],
  );

  const { myNet, memberBalances, defaultRecipient, defaultAmount } = useMemo(() => {
    const accountOwes = accountId ? memberOwes?.[accountId] || {} : {};
    const accountNets = accountId ? memberNetBalances?.[accountId] || {} : {};
    const hasNetBalances = Object.keys(accountNets).length > 0;

    const currentUserOwed = roundAmount(
      Number(accountOwes?.[currentUserName] ?? 0),
    );
    const currentUserNet =
      currentUserName && currentUserName in accountNets
        ? roundAmount(Number(accountNets[currentUserName]))
        : currentUserOwed > 0
          ? -currentUserOwed
          : 0;

    const balances = {};
    otherMembers.forEach((member) => {
      const hasMemberNet = member in accountNets;
      const memberOwed = roundAmount(Number(accountOwes?.[member] ?? 0));
      const net = hasMemberNet
        ? roundAmount(Number(accountNets[member]))
        : memberOwed > 0
          ? -memberOwed
          : 0;

      let suggested = 0;
      if (currentUserOwed > 0) {
        if (hasMemberNet) {
          if (net > 0) {
            const rawSuggested = Math.min(currentUserOwed, net, 100000);
            suggested = Math.max(1, Math.round(rawSuggested));
          }
        } else if (!hasNetBalances && memberOwed === 0) {
          const rawSuggested = Math.min(currentUserOwed, 100000);
          suggested = Math.max(1, Math.round(rawSuggested));
        }
      }

      balances[member] = { net, suggested };
    });

    const sortedRecipients = [...otherMembers]
      .filter((member) => (balances[member]?.net ?? 0) >= 0)
      .sort((a, b) => (balances[b]?.net ?? 0) - (balances[a]?.net ?? 0));
    const initialRecipient = sortedRecipients[0] || "";
    const initialSuggested = balances[initialRecipient]?.suggested || 0;

    return {
      myNet: currentUserNet,
      memberBalances: balances,
      defaultRecipient: initialRecipient,
      defaultAmount: initialSuggested > 0 ? String(initialSuggested) : "",
    };
  }, [accountId, currentUserName, memberNetBalances, memberOwes, otherMembers]);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }

    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setRecipient(defaultRecipient);
      setAmount(defaultAmount);
      setNote("");
      setError("");
      setHasEditedAmount(false);
    }
  }, [isOpen, defaultRecipient, defaultAmount]);

  useEffect(() => {
    if (!isOpen) return;
    if (recipient && (memberBalances[recipient]?.net ?? 0) < 0) {
      setRecipient(defaultRecipient);
      if (!hasEditedAmount) {
        setAmount(defaultAmount);
      }
    }
  }, [
    isOpen,
    recipient,
    memberBalances,
    defaultRecipient,
    defaultAmount,
    hasEditedAmount,
  ]);

  const handleClose = (status) => {
    setError("");
    onClose(status);
  };

  const handleSelectRecipient = (member) => {
    if ((memberBalances[member]?.net ?? 0) < 0) return;
    setRecipient(member);
    setError("");
    if (!hasEditedAmount) {
      const suggested = memberBalances[member]?.suggested || 0;
      setAmount(suggested > 0 ? String(suggested) : "");
    }
  };

  const handleAmountChange = (e) => {
    setHasEditedAmount(true);
    setAmount(sanitizeWholeNumber(e.target.value));
    if (error) setError("");
  };

  const selectedSuggested = recipient
    ? memberBalances[recipient]?.suggested || 0
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accountId || !currentUserName) {
      setError("Account or user information is not loaded yet.");
      return;
    }

    if (
      !recipient ||
      !otherMembers.includes(recipient) ||
      (memberBalances[recipient]?.net ?? 0) < 0
    ) {
      setError("Please select an eligible member to repay.");
      return;
    }

    const numericAmount = Number(amount);
    if (
      !amount ||
      !/^\d+$/.test(String(amount)) ||
      !Number.isInteger(numericAmount) ||
      numericAmount <= 0
    ) {
      setError("Please enter a valid whole number amount greater than ₹0.");
      return;
    }

    if (numericAmount > 100000) {
      setError("Repayment amount cannot exceed ₹1,00,000.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const description = note.trim() || `Repayment to ${recipient}`;
      await axiosInstance.post(
        `${import.meta.env.VITE_BACKEND_URL}/payment/add`,
        {
          accountId,
          where: description,
          paidBy: currentUserName,
          amount: numericAmount,
          memberExpenses: accountMembers.map((member) => ({
            member,
            amount: member === recipient ? numericAmount : 0,
          })),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        },
      );
      handleClose(true);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message?.[0]?.msg ||
        err.response?.data?.message ||
        "Failed to record repayment.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => handleClose(false)}
      title="Repay Member"
      subtitle="Settle balances with a group member"
      icon={<Orb size="md" />}
      maxWidth="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => handleClose(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="repay-form"
            variant="accent"
            loading={loading}
            disabled={
              otherMembers.length === 0 ||
              !recipient ||
              (memberBalances[recipient]?.net ?? 0) < 0
            }
          >
            {loading ? "Recording..." : "Record Repayment"}
          </Button>
        </div>
      }
    >
      <form id="repay-form" onSubmit={handleSubmit} className="space-y-4">
        {currentUserName && (
          <GlassCard
            variant="weak"
            padding="sm"
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={currentUserName} size="sm" tone="mint" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted">Paying as</p>
                <p className="text-[13px] font-semibold text-ink truncate">
                  {currentUserName}
                </p>
              </div>
            </div>
            {myNet < 0 ? (
              <Badge variant="pink">
                Shall pay ₹{formatRupees(Math.abs(myNet))}
              </Badge>
            ) : myNet > 0 ? (
              <Badge variant="mint">Shall receive ₹{formatRupees(myNet)}</Badge>
            ) : (
              <Badge variant="glass">Settled up</Badge>
            )}
          </GlassCard>
        )}

        <div>
          <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink mb-2 pl-1">
            <LuUsers className="w-4 h-4 text-muted" strokeWidth={1.6} />
            Repay To
          </span>

          {otherMembers.length === 0 ? (
            <GlassCard variant="weak" padding="sm">
              <p className="text-[12px] text-muted text-center py-2">
                No other members found in this account.
              </p>
            </GlassCard>
          ) : (
            <GlassCard
              variant="weak"
              padding="sm"
              className="space-y-2"
              role="radiogroup"
              aria-label="Select member to repay"
            >
              {otherMembers.map((member) => {
                const memberNet = memberBalances[member]?.net ?? 0;
                const isDisabled = memberNet < 0;
                const isSelected = !isDisabled && recipient === member;

                return (
                  <button
                    key={member}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isDisabled}
                    onClick={() => handleSelectRecipient(member)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-tile border text-left transition-all duration-200 sense-focus-ring ${
                      isDisabled
                        ? "opacity-45 bg-glass-weak border-glass-border cursor-not-allowed"
                        : isSelected
                          ? "bg-[var(--surface-white)] border-accent shadow-chip cursor-pointer"
                          : "bg-[var(--surface-white)]/60 border-glass-border hover:bg-[var(--surface-white)]/85 cursor-pointer"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-pill border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-accent border-accent text-[var(--text-on-accent)]"
                          : "border-glass-border bg-glass-weak"
                      }`}
                    >
                      {isSelected && <LuCheck className="w-2.5 h-2.5" strokeWidth={2.5} />}
                    </span>
                    <Avatar
                      name={member}
                      size="sm"
                      tone={isSelected ? "orb" : "peach"}
                    />
                    <span className="flex-1 text-[13px] font-medium text-ink truncate">
                      {member}
                    </span>
                    {memberNet > 0 ? (
                      <Badge variant="mint">
                        Shall receive ₹{formatRupees(memberNet)}
                      </Badge>
                    ) : memberNet < 0 ? (
                      <Badge variant="pink">
                        Shall pay ₹{formatRupees(Math.abs(memberNet))}
                      </Badge>
                    ) : (
                      <Badge variant="glass">Settled</Badge>
                    )}
                  </button>
                );
              })}
            </GlassCard>
          )}
        </div>

        <div>
          <Input
            label="Amount"
            labelIcon={LuIndianRupee}
            leadingText="₹"
            type="number"
            name="amount"
            min="1"
            max="100000"
            step="1"
            value={amount}
            onChange={handleAmountChange}
            placeholder="0 - 100,000"
            required
          />
          {selectedSuggested > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 pl-1">
              <Chip
                active={roundAmount(Number(amount)) === selectedSuggested}
                onClick={() => {
                  setHasEditedAmount(true);
                  setAmount(String(selectedSuggested));
                  if (error) setError("");
                }}
              >
                Suggested: ₹{formatRupees(selectedSuggested)}
              </Chip>
            </div>
          )}
        </div>

        <Input
          label="Note (Optional)"
          labelIcon={LuPencil}
          type="text"
          name="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={recipient ? `Repayment to ${recipient}` : "Repayment note"}
        />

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

export default RepayPopup;
