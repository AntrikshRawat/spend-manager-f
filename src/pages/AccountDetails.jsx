import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuBellRing,
  LuFileText,
  LuHandCoins,
  LuIndianRupee,
  LuPlus,
  LuShieldCheck,
  LuSparkles,
  LuTrash2,
  LuUsers,
} from "react-icons/lu";
import AddTransactionPopup from "../components/AddTransactionPopup";
import RepayPopup from "../components/RepayPopup";
import axiosInstance from "../functions/axiosInstance";
import TransactionsHistory from "../components/TransactionsHistory";
import AccountPaidSpend from "../components/AccountPaidSpend";
import useUserStore from "../store/useUserStore";
import useAccountStore from "../store/useAccountStore";
import { toast } from "react-toastify";
import ReportViewer from "../components/ReportViewer";
import SetMonthlyLimitPopup from "../components/SetMonthlyLimitPopup";
import {
  Avatar,
  Badge,
  Button,
  GlassCard,
  Modal,
  Orb,
  OrbLoader,
  ProgressBar,
} from "../components/ui";

const AccountDetails = () => {
  const [account, setAccount] = useState({});
  const [members, setMembers] = useState([]);
  let { acId } = useParams();
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isRepayOpen, setIsRepayOpen] = useState(false);
  const [isSetLimitOpen, setIsSetLimitOpen] = useState(false);
  const paymentEvent = useMemo(() => {
    return new CustomEvent("paymentUpdate");
  }, []);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const user = useUserStore((u) => u.user);
  const monthlyLimits = useAccountStore((s) => s.monthlyLimits);
  const memberOwes = useAccountStore((s) => s.memberOwes);
  const memberNetBalances = useAccountStore((s) => s.memberNetBalances);
  const [isAISummaryLoading, setIsAISummaryLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [showSummaryPopup, setShowSummaryPopup] = useState(false);
  const [paidSpendSummery, setPaidSpendSummery] = useState({});
  const [paidSpendLoading, setPaidSpendLoading] = useState(true);
  const [reminderTimeout, setReminderTimeout] = useState(0);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [selectedMonthData, setSelectedMonthData] = useState(() => {
    const now = new Date();
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return {
      monthKey: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0",
      )}`,
      monthName: `${monthNames[now.getMonth()]} ${now.getFullYear()}`,
      monthLabel: "",
      totalSpend: null,
      totalTransactions: null,
    };
  });

  const handleMonthChange = useCallback((stats) => {
    setSelectedMonthData(stats);
  }, []);

  const currentMonthlyLimit = useMemo(() => {
    if (!account?._id) return 10000;
    const accountLimits = monthlyLimits?.[account._id];
    if (accountLimits) {
      if (
        selectedMonthData.monthName &&
        accountLimits[selectedMonthData.monthName] !== undefined
      ) {
        return accountLimits[selectedMonthData.monthName];
      }
      if (
        selectedMonthData.monthKey &&
        accountLimits[selectedMonthData.monthKey] !== undefined
      ) {
        return accountLimits[selectedMonthData.monthKey];
      }
      if (
        selectedMonthData.monthLabel &&
        accountLimits[selectedMonthData.monthLabel] !== undefined
      ) {
        return accountLimits[selectedMonthData.monthLabel];
      }
    }
    return account.monthlyLimit || 10000;
  }, [account?._id, account?.monthlyLimit, monthlyLimits, selectedMonthData]);

  const displayedSpend =
    selectedMonthData.totalSpend !== null
      ? selectedMonthData.totalSpend
      : account.totalSpend || 0;

  const displayedTransactions =
    selectedMonthData.totalTransactions !== null
      ? selectedMonthData.totalTransactions
      : account.totalTransaction || 0;

  const accountOwes = account?._id ? memberOwes?.[account._id] : undefined;

  const currentUserOwes = useMemo(() => {
    if (!accountOwes || !user?.userName) return false;
    return Number(accountOwes[user.userName] ?? 0) > 0;
  }, [accountOwes, user?.userName]);

  const fetchMembersName = useCallback(
    async (userIds) => {
      try {
        const { data } = await axiosInstance.post(
          `${backendUrl}/auth/v1/usernames`,
          { userIds },
          { withCredentials: true },
        );
        setMembers([...data]);
      } catch (err) {
        console.error("Failed to fetch MembersName", err);
      }
    },
    [backendUrl],
  );

  const fetchUserPaidSpend = useCallback(
    async (accountId, currentMembers, month) => {
      try {
        setPaidSpendLoading(true);
        const params = { accountId: accountId };
        if (month) {
          params.month = month;
        }
        const { data } = await axiosInstance.post(
          `${backendUrl}/payment/paidspend`,
          { accountMembers: currentMembers },
          {
            params,
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
          },
        );
        setPaidSpendSummery(data);
      } catch (err) {
        console.error("Failed to fetch user paid-spend data:", err);
      } finally {
        setPaidSpendLoading(false);
      }
    },
    [backendUrl],
  );

  const fetchAccountDetails = useCallback(async () => {
    try {
      setAccount({});
      setIsFetching(true);
      const { data } = await axiosInstance.post(
        `${backendUrl}/account/details`,
        { acId },
        { withCredentials: true },
      );
      if (!data || !data?._id) {
        navigate("/my-accounts");
        return;
      }
      setAccount(data);
      if (data.accountType === "shared") {
        await fetchMembersName(data.accountMembers);
      }
    } catch {
      navigate("/my-accounts");
    } finally {
      setIsFetching(false);
    }
  }, [acId, navigate, fetchMembersName, backendUrl]);

  const paymentEventHandler = useCallback(() => {
    fetchAccountDetails();
  }, [fetchAccountDetails]);

  const localPaymentEventHandler = useCallback(() => {
    fetchAccountDetails();
    if (account?._id && account.accountType === "shared" && members.length > 0) {
      useAccountStore.getState().syncAccountMemberOwes(account._id, members);
    }
  }, [fetchAccountDetails, account?._id, account?.accountType, members]);

  useEffect(() => {
    window.addEventListener("updateEvent", paymentEventHandler);
    window.addEventListener("paymentUpdate", localPaymentEventHandler);
    return () => {
      window.removeEventListener("updateEvent", paymentEventHandler);
      window.removeEventListener("paymentUpdate", localPaymentEventHandler);
    };
  }, [paymentEventHandler, localPaymentEventHandler]);

  useEffect(() => {
    fetchAccountDetails();
  }, [fetchAccountDetails]);

  useEffect(() => {
    if (
      account?._id &&
      account.accountType === "shared" &&
      members.length > 0
    ) {
      fetchUserPaidSpend(account._id, members, selectedMonthData.monthKey);
    }
  }, [
    account?._id,
    account?.accountType,
    members,
    selectedMonthData.monthKey,
    fetchUserPaidSpend,
  ]);

  useEffect(() => {
    if (
      account?._id &&
      account.accountType === "shared" &&
      members.length > 0 &&
      (!memberOwes?.[account._id] || !memberNetBalances?.[account._id])
    ) {
      useAccountStore.getState().syncAccountMemberOwes(account._id, members);
    }
  }, [
    account?._id,
    account?.accountType,
    members,
    memberOwes,
    memberNetBalances,
  ]);

  const handleClearTransactions = async () => {
    if (!window.confirm("Are you sure you want to clear all transactions?"))
      return;
    setLoading(true);
    try {
      const { data } = await axiosInstance.put(
        `${backendUrl}/payment/clear`,
        {},
        {
          params: { accountId: account?._id },
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        },
      );
      toast.success(data.message);
      window.dispatchEvent(paymentEvent);
      fetchAccountDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to clear transactions.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemindGroup = async () => {
    if (reminderTimeout !== 0) {
      toast.info("Reminder is Under Cooldown.");
      return;
    }
    try {
      const { data } = await axiosInstance.get(
        `${backendUrl}/account/reminder`,
        {
          params: { accountId: account?._id },
        },
      );
      if (data?.msg) {
        if (data?.status) toast.success(data.msg);
        else toast.error(data.msg);
      }
      setReminderTimeout(Date.now());
      setTimeout(() => {
        setReminderTimeout(0);
      }, 10000);
    } catch (err) {
      toast.error("Something Went Wrong.");
      console.error(err);
    }
  };

  const handleAISummarizer = async () => {
    if (account.totalTransaction < 3) {
      toast.info("Minimum 5 transactions required for AI summary analysis");
      return;
    }

    setIsAISummaryLoading(true);
    setShowSummaryPopup(true);
    try {
      const { data } = await axiosInstance.post(
        `${backendUrl}/userAccount/accountsummery`,
        { accountId: account?._id },
        { withCredentials: true },
      );
      if (data && data.summary) {
        setAiSummary(data.summary);
      } else {
        toast.error("No summary available");
      }
    } catch {
      toast.error("Failed to generate AI summary");
      setShowSummaryPopup(false);
    } finally {
      setIsAISummaryLoading(false);
    }
  };

  const closeSummaryPopup = () => {
    setShowSummaryPopup(false);
    setAiSummary("");
  };

  return (
    <div className="space-y-[var(--gap)] pb-8">
      {/* Top Navigation & Account Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          to="/my-accounts"
          leadingIcon={LuArrowLeft}
        >
          Back to Accounts
        </Button>
      </div>

      <GlassCard
        dotTexture
        padding="lg"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sense-stagger"
        style={{ "--stagger-index": 0 }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <Orb size="md" />
          <div className="min-w-0">
            <h1 className="text-[24px] sm:text-[28px] font-semibold text-ink tracking-tight truncate">
              {!isFetching ? account?.accountName : "Loading..."}
            </h1>
            {account?.accountType && (
              <div className="mt-1.5">
                <Badge
                  variant={account.accountType === "personal" ? "mint" : "peach"}
                  icon={LuSparkles}
                >
                  {account.accountType === "personal" ? "Personal" : "Shared"}
                </Badge>
              </div>
            )}
          </div>
        </div>

        <Button
          variant="accent"
          leadingIcon={LuPlus}
          onClick={() => setIsAddTransactionOpen(true)}
          className="shrink-0"
        >
          Add Transaction
        </Button>
      </GlassCard>

      {/* Bento Stats Grid */}
      <div
        className={`sense-bento-grid grid-cols-1 sm:grid-cols-2 ${
          account.accountType === "personal" ? "xl:grid-cols-4" : "xl:grid-cols-3"
        }`}
      >
        <GlassCard
          hover
          className="flex flex-col justify-between gap-4 sense-stagger"
          style={{ "--stagger-index": 1 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">Total Spend</p>
              <p className="text-[11px] font-medium text-secondary mt-0.5">
                {selectedMonthData.monthName}
              </p>
            </div>
            <Avatar size="sm" tone="mint">
              <LuIndianRupee className="w-4 h-4 text-ink" strokeWidth={1.65} />
            </Avatar>
          </div>
          <p className="text-[26px] font-semibold text-ink tracking-tight">
            ₹{!isFetching ? displayedSpend.toLocaleString("en-IN") : "-"}
          </p>
        </GlassCard>

        <GlassCard
          hover
          className="flex flex-col justify-between gap-4 sense-stagger"
          style={{ "--stagger-index": 2 }}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] font-medium text-muted">Members</p>
            <Avatar size="sm" tone="sky">
              <LuUsers className="w-4 h-4 text-ink" strokeWidth={1.65} />
            </Avatar>
          </div>
          <p className="text-[26px] font-semibold text-ink tracking-tight">
            {!isFetching ? account.accountMembers?.length : "-"}
          </p>
        </GlassCard>

        {account.accountType === "personal" && (
          <GlassCard
            hover
            className="flex flex-col justify-between gap-3 sense-stagger"
            style={{ "--stagger-index": 3 }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-medium text-muted">
                  Monthly Limit
                </p>
                <p className="text-[11px] font-medium text-secondary mt-0.5">
                  {selectedMonthData.monthName}
                </p>
              </div>
              <Avatar size="sm" tone="peach">
                <LuShieldCheck className="w-4 h-4 text-ink" strokeWidth={1.65} />
              </Avatar>
            </div>
            <div>
              <p className="text-[26px] font-semibold text-ink tracking-tight mb-2">
                ₹{!isFetching ? currentMonthlyLimit.toLocaleString("en-IN") : "-"}
              </p>
              {!isFetching && (
                <ProgressBar
                  value={displayedSpend}
                  max={currentMonthlyLimit}
                  label="Used"
                  showPercent
                />
              )}
            </div>
          </GlassCard>
        )}

        <GlassCard
          hover
          className="flex flex-col justify-between gap-4 sense-stagger"
          style={{ "--stagger-index": 4 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-muted">
                Total Transactions
              </p>
              <p className="text-[11px] font-medium text-secondary mt-0.5">
                {selectedMonthData.monthName}
              </p>
            </div>
            <Avatar size="sm" tone="lavender">
              <LuFileText className="w-4 h-4 text-ink" strokeWidth={1.65} />
            </Avatar>
          </div>
          <p className="text-[26px] font-semibold text-ink tracking-tight">
            {!isFetching ? displayedTransactions : "-"}
          </p>
        </GlassCard>
      </div>

      {/* Paid / Spend Summary for Shared Accounts */}
      {account.accountType === "shared" && (
        <AccountPaidSpend
          accountMembers={members}
          paidSpendLoading={paidSpendLoading}
          paidSpendSummery={paidSpendSummery}
        />
      )}

      {/* Quick Actions Bento Panel */}
      <GlassCard padding="md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[15px] font-semibold text-ink">Quick Actions</h2>
          <Badge variant="accent" icon={LuSparkles}>
            Account Tools
          </Badge>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            account.accountType === "shared" &&
            account.accountHolder === user?._id
              ? "lg:grid-cols-4"
              : "lg:grid-cols-3"
          } gap-3`}
        >
          {account.accountType === "shared" && (
            <Button
              variant="primary"
              leadingIcon={LuHandCoins}
              onClick={() => setIsRepayOpen(true)}
              disabled={
                isFetching ||
                !accountOwes ||
                !currentUserOwes ||
                !members.some((member) => member !== user?.userName)
              }
              className="w-full"
            >
              Repay
            </Button>
          )}

          {account.accountHolder === user?._id && (
            <Button
              variant="danger"
              leadingIcon={LuTrash2}
              onClick={handleClearTransactions}
              disabled={account.totalTransaction === 0 || loading}
              loading={loading}
              className="w-full"
            >
              Clear Transactions
            </Button>
          )}

          <Button
            variant="secondary"
            leadingIcon={LuSparkles}
            onClick={handleAISummarizer}
            disabled={isFetching}
            className="w-full"
          >
            AI Summarizer
          </Button>

          {account.accountType === "personal" ? (
            <Button
              variant="secondary"
              leadingIcon={LuShieldCheck}
              onClick={() => setIsSetLimitOpen(true)}
              disabled={isFetching}
              className="w-full"
            >
              Set Monthly Limit
            </Button>
          ) : (
            <Button
              variant="secondary"
              leadingIcon={LuBellRing}
              onClick={handleRemindGroup}
              disabled={
                !account ||
                account?.totalTransaction == 0 ||
                reminderTimeout !== 0
              }
              className="w-full"
            >
              {reminderTimeout == 0 ? "Send Reminder" : "Under Cooldown..."}
            </Button>
          )}
        </div>
      </GlassCard>

      {/* Transactions Section */}
      <TransactionsHistory
        accountId={account?._id}
        accountType={account.accountType}
        accountMembers={members}
        paymentEvent={paymentEvent}
        onMonthChange={handleMonthChange}
        onRefresh={() => window.dispatchEvent(paymentEvent)}
      />

      {/* AI Summary Modal */}
      <Modal
        isOpen={showSummaryPopup}
        onClose={closeSummaryPopup}
        title="AI Account Summary"
        subtitle="Powered by AI analysis"
        icon={<Orb size="md" />}
        maxWidth="2xl"
        footer={
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="secondary"
              onClick={closeSummaryPopup}
              className="flex-1"
            >
              Close
            </Button>
            <Button
              variant="accent"
              onClick={closeSummaryPopup}
              className="flex-1"
            >
              Got It
            </Button>
          </div>
        }
      >
        {isAISummaryLoading ? (
          <OrbLoader
            size="lg"
            label="AI is analyzing your account..."
            sublabel="Generating intelligent insights from your transaction data"
          />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Orb size="sm" />
              <h3 className="text-[14px] font-semibold text-ink">
                Account Insights
              </h3>
            </div>
            <ReportViewer text={aiSummary} />
          </div>
        )}
      </Modal>

      <AddTransactionPopup
        isOpen={isAddTransactionOpen}
        accountMembers={members}
        accountId={account?._id}
        onClose={(value) => {
          setIsAddTransactionOpen(false);
          if (value) {
            toast.success("Transaction Added Successfully.");
            window.dispatchEvent(paymentEvent);
            fetchAccountDetails();
          }
        }}
        accountType={account.accountType}
      />

      <RepayPopup
        isOpen={isRepayOpen}
        accountMembers={members}
        accountId={account?._id}
        onClose={(value) => {
          setIsRepayOpen(false);
          if (value) {
            toast.success("Repayment recorded successfully.");
            window.dispatchEvent(paymentEvent);
            fetchAccountDetails();
          }
        }}
      />

      <SetMonthlyLimitPopup
        isOpen={isSetLimitOpen}
        onClose={() => setIsSetLimitOpen(false)}
        accountId={account?._id}
        initialLimit={currentMonthlyLimit}
        defaultMonthKey={selectedMonthData.monthKey}
      />
    </div>
  );
};

export default AccountDetails;
