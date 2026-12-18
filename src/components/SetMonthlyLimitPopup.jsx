import { useState, useEffect, useMemo } from "react";
import { LuCalendar, LuIndianRupee } from "react-icons/lu";
import { toast } from "react-toastify";
import { sanitizeWholeNumber } from "../functions/numberInput";
import useAccountStore from "../store/useAccountStore";
import { Button, Chip, Input, Modal, Orb, Select } from "./ui";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const QUICK_AMOUNTS = [1000, 5000, 10000, 20000, 50000];

const SetMonthlyLimitPopup = ({
  isOpen,
  onClose,
  accountId,
  initialLimit = 10000,
  defaultMonthKey,
}) => {
  const monthlyLimits = useAccountStore((s) => s.monthlyLimits);
  const setMonthlyLimit = useAccountStore((s) => s.setMonthlyLimit);

  const monthOptions = useMemo(() => {
    const options = [];
    const now = new Date();
    for (let offset = 0; offset <= 11; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      const name = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const isCurrent = offset === 0;
      options.push({
        name,
        key,
        year: d.getFullYear(),
        month: d.getMonth(),
        label: isCurrent ? `${name} (Current Month)` : name,
        isCurrent,
      });
    }
    return options;
  }, []);

  const [selectedMonthKey, setSelectedMonthKey] = useState(monthOptions[0]?.key || "");
  const [limitValue, setLimitValue] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (defaultMonthKey && monthOptions.some((m) => m.key === defaultMonthKey)) {
        setSelectedMonthKey(defaultMonthKey);
      } else if (monthOptions[0]?.key) {
        setSelectedMonthKey(monthOptions[0].key);
      }
    }
  }, [isOpen, defaultMonthKey, monthOptions]);

  const activeOption = useMemo(() => {
    return monthOptions.find((m) => m.key === selectedMonthKey) || monthOptions[0];
  }, [monthOptions, selectedMonthKey]);

  useEffect(() => {
    if (isOpen && accountId && activeOption) {
      const stored =
        monthlyLimits?.[accountId]?.[activeOption.name] ??
        monthlyLimits?.[accountId]?.[activeOption.key] ??
        initialLimit;
      const numStored = Number(stored);
      setLimitValue(
        String(
          Number.isFinite(numStored) && numStored >= 1000
            ? Math.round(numStored)
            : 10000,
        ),
      );
    }
  }, [isOpen, accountId, selectedMonthKey]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(limitValue);
    if (!limitValue || !Number.isInteger(num) || num < 1000) {
      toast.error(
        "Please enter a valid whole number monthly limit of at least ₹1,000",
      );
      return;
    }

    setMonthlyLimit(accountId, activeOption.name, num, activeOption.key);
    toast.success(`Monthly limit for ${activeOption.name} updated to ₹${num.toLocaleString("en-IN")}`);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Set Monthly Limit"
      subtitle="Define your target spend budget for the month"
      icon={<Orb size="md" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Select
          label="Target Month"
          labelIcon={LuCalendar}
          value={selectedMonthKey}
          onChange={(e) => setSelectedMonthKey(e.target.value)}
        >
          {monthOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </Select>

        <Input
          label="Monthly Spend Limit (₹)"
          labelIcon={LuIndianRupee}
          leadingText="₹"
          type="number"
          min="1000"
          step="1"
          value={limitValue}
          onChange={(e) => setLimitValue(sanitizeWholeNumber(e.target.value))}
          placeholder="10000"
          helperText="Minimum limit is ₹1,000"
          required
        />

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted mb-2.5 pl-1">
            Quick Presets
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <Chip
                key={amt}
                active={Number(limitValue) === amt}
                onClick={() => setLimitValue(String(amt))}
              >
                ₹{amt.toLocaleString("en-IN")}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="accent"
            className="flex-1"
          >
            Save Limit
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default SetMonthlyLimitPopup;
