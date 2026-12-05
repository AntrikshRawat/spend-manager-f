import { useEffect, useState } from "react";
import { LuArrowUpRight, LuClock, LuFileText } from "react-icons/lu";
import axiosInstance from "../functions/axiosInstance";
import formatDate from "../functions/formatDate";
import {
  Badge,
  Button,
  EmptyState,
  GlassCard,
  Modal,
  Orb,
  OrbLoader,
} from "./ui";

const fetchTop5Transactions = async (accountId, signal) => {
  try {
    const { data } = await axiosInstance.get(
      `${import.meta.env.VITE_BACKEND_URL}/payment`,
      {
        params: { accountId },
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
        signal,
      },
    );
    return (data || []).slice(-5).reverse();
  } catch (err) {
    if (err.name === "CanceledError") return null;
    console.error("Failed to fetch transactions:", err);
    return [];
  }
};

export default function AccountPreview({ previewAccount, closePreview }) {
  const [previewTransactions, setPreviewTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadPreviewTransactions = async () => {
      if (previewAccount?._id) {
        setLoadingTransactions(true);
        const transactions = await fetchTop5Transactions(
          previewAccount._id,
          controller.signal,
        );
        if (transactions) {
          setPreviewTransactions(transactions);
          setLoadingTransactions(false);
        }
      } else {
        setPreviewTransactions([]);
      }
    };

    loadPreviewTransactions();

    return () => controller.abort();
  }, [previewAccount]);

  if (!previewAccount) return null;

  return (
    <Modal
      isOpen={Boolean(previewAccount)}
      onClose={closePreview}
      title={previewAccount.accountName}
      subtitle="Recent activity preview"
      icon={<Orb size="md" />}
      maxWidth="2xl"
      footer={
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="secondary"
            onClick={closePreview}
            className="flex-1"
          >
            Close
          </Button>
          <Button
            variant="primary"
            to={`/my-accounts/${previewAccount._id}`}
            trailingIcon={LuArrowUpRight}
            className="flex-1"
          >
            View Full Details
          </Button>
        </div>
      }
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted mb-4">
        Recent Transactions
      </p>

      {loadingTransactions ? (
        <OrbLoader size="md" label="Loading transactions..." className="py-10" />
      ) : previewTransactions.length > 0 ? (
        <div className="space-y-3">
          {previewTransactions.map((tx, idx) => (
            <GlassCard
              key={tx._id || idx}
              variant="weak"
              hover
              padding="sm"
              className="flex flex-col gap-2"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-ink truncate">
                    {tx.where}
                  </p>
                  <p className="text-[12px] text-secondary flex items-center gap-2 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-pill bg-accent shrink-0" />
                    Paid by {tx.paidBy}
                  </p>
                </div>
                <Badge variant="mint" className="text-[13px] font-semibold shrink-0">
                  ₹{tx.amount}
                </Badge>
              </div>
              <p className="text-[11px] text-muted flex items-center gap-1.5">
                <LuClock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                {formatDate(tx.date)}
              </p>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={LuFileText}
          title="No transactions found"
          description="Transactions will appear here once expenses are recorded."
          className="py-10"
        />
      )}
    </Modal>
  );
}
