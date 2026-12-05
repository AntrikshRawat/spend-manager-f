import { Link, useNavigate } from "react-router-dom";
import {
  LuCheck,
  LuEye,
  LuFileText,
  LuIndianRupee,
  LuPlus,
  LuSparkles,
  LuTrash2,
  LuUsers,
} from "react-icons/lu";
import { useEffect, useState } from "react";
import useUserStore from "../store/useUserStore";
import axiosInstance from "../functions/axiosInstance";
import { toast } from "react-toastify";
import useAccountStore from "../store/useAccountStore";
import { AccountSkeleton } from "../Skeletons/AccountSkeleton";
import AccountPreview from "../components/AccountPreview";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  GlassCard,
  ImageCard,
  Modal,
  Orb,
  TabGroup,
} from "../components/ui";

const TAB_ITEMS = [
  { value: "all", label: "All Accounts" },
  { value: "created", label: "Created by Me" },
  { value: "joined", label: "Joined" },
];

export default function MyAccounts() {
  const navigate = useNavigate();
  const user = useUserStore((u) => u.user);
  const isLoggedIn = useUserStore((u) => u.isLoggedIn);
  const createdAccounts = useAccountStore((s) => s.createdAccounts);
  const joinedAccounts = useAccountStore((s) => s.joinedAccounts);
  const fetchAndUpdateAccounts = useAccountStore(
    (s) => s.fetchAndUpdateAccounts,
  );
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [previewAccount, setPreviewAccount] = useState(null);
  const [preview, setIsPreview] = useState(false);

  useEffect(() => {
    window.addEventListener("updateEvent", fetchAndUpdateAccounts);

    return () => {
      window.removeEventListener("updateEvent", fetchAndUpdateAccounts);
    };
  }, [fetchAndUpdateAccounts]);

  useEffect(() => {
    fetchAndUpdateAccounts();
  }, [fetchAndUpdateAccounts]);

  useEffect(() => {
    const loadAccounts = async () => {
      if (createdAccounts !== null && joinedAccounts !== null) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      if (isLoggedIn) {
        await fetchAndUpdateAccounts();
      }
      setIsLoading(false);
    };
    loadAccounts();
  }, [createdAccounts, joinedAccounts, fetchAndUpdateAccounts, isLoggedIn]);

  useEffect(() => {
    if (!user && !isLoggedIn) {
      navigate("/login");
      return;
    }
  }, [user, isLoggedIn, navigate]);

  let filteredAccounts = [];
  if (createdAccounts !== null && joinedAccounts !== null) {
    const allAccounts = [...createdAccounts, ...joinedAccounts];
    if (activeTab === "all") {
      filteredAccounts = allAccounts;
    } else if (activeTab === "created") {
      filteredAccounts = createdAccounts;
    } else if (activeTab === "joined") {
      filteredAccounts = joinedAccounts;
    }
  }

  const handleDeleteAccount = async (accountId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this account? This action cannot be undone.",
    );
    if (!confirmed) return;
    setIsDeleting(true);
    setDeleteMessage("Deleting your account...");
    try {
      await axiosInstance.delete(
        `${import.meta.env.VITE_BACKEND_URL}/account/delete`,
        {
          data: { accountId },
          withCredentials: true,
        },
      );
      setDeleteMessage("Account deleted successfully!");
      fetchAndUpdateAccounts();
      setTimeout(() => {
        setIsDeleting(false);
        setDeleteMessage("");
      }, 1500);
    } catch (error) {
      console.error("Failed to delete account:", error);
      setDeleteMessage("Failed to delete account. Please try again.");
      toast.error("Failed to delete account. Please try again.");
      setTimeout(() => {
        setIsDeleting(false);
        setDeleteMessage("");
      }, 2000);
    }
  };

  if (isLoading && (createdAccounts === null || joinedAccounts === null)) {
    return (
      <div className="space-y-[var(--gap)]">
        <GlassCard dotTexture className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Orb size="md" />
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-semibold text-ink tracking-tight">
                My Accounts
              </h1>
              <p className="text-[13px] text-secondary">
                Manage all your shared spending accounts in one place
              </p>
            </div>
          </div>
          <TabGroup
            variant="track"
            items={TAB_ITEMS}
            value={activeTab}
            onChange={setActiveTab}
          />
        </GlassCard>

        <div className="sense-bento-grid grid-cols-1 md:grid-cols-2">
          <AccountSkeleton />
          <AccountSkeleton />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Deleting Status Modal */}
      <Modal
        isOpen={isDeleting}
        showCloseButton={false}
        closeOnBackdrop={false}
        maxWidth="xs"
      >
        <div className="flex flex-col items-center gap-4 text-center py-4">
          {deleteMessage === "Deleting your account..." ? (
            <Orb size="lg" pulse />
          ) : (
            <Avatar size="lg" tone="mint">
              <LuCheck className="w-7 h-7 text-ink" strokeWidth={2} />
            </Avatar>
          )}
          <span className="text-[16px] font-semibold text-ink">
            {deleteMessage}
          </span>
        </div>
      </Modal>

      <div
        className={`space-y-[var(--gap)] transition-all duration-300 ${
          isDeleting ? "blur-sm pointer-events-none select-none" : ""
        }`}
      >
        {/* Header Bento Bar */}
        <GlassCard
          dotTexture
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sense-stagger"
          style={{ "--stagger-index": 0 }}
        >
          <div className="flex items-center gap-3.5">
            <Orb size="md" />
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-semibold text-ink tracking-tight">
                My Accounts
              </h1>
              <p className="text-[13px] text-secondary">
                Manage all your shared spending accounts in one place
              </p>
            </div>
          </div>

          <TabGroup
            variant="track"
            items={TAB_ITEMS}
            value={activeTab}
            onChange={setActiveTab}
          />
        </GlassCard>

        {/* Empty State for Joined Accounts */}
        {activeTab === "joined" && filteredAccounts?.length === 0 && (
          <GlassCard>
            <EmptyState
              icon={LuUsers}
              title="No Joined Accounts"
              description="You haven't joined any shared accounts yet. Ask a friend to invite you to their account!"
            />
          </GlassCard>
        )}

        {/* Accounts Bento Grid */}
        <div className="sense-bento-grid grid-cols-1 md:grid-cols-2">
          {filteredAccounts.map((account, index) => {
            const isPersonal = account.accountType === "personal";
            const isCreator = createdAccounts?.some(
              (acc) => acc._id === account?._id,
            );

            return (
              <Link
                key={account._id}
                to={`/my-accounts/${account._id}`}
                className="block group sense-focus-ring rounded-card sense-stagger"
                style={{ "--stagger-index": index + 1 }}
              >
                <GlassCard
                  hover
                  padding="md"
                  className="h-full flex flex-col justify-between gap-5"
                >
                  {/* Top Row: Name, Badge, Actions */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                      <h2 className="text-[17px] sm:text-[18px] font-semibold text-ink truncate group-hover:text-accent transition-colors duration-200">
                        {account.accountName}
                      </h2>
                      <Badge
                        variant={isPersonal ? "mint" : "peach"}
                        icon={LuSparkles}
                      >
                        {isPersonal ? "Personal" : "Shared"}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="icon"
                        size="sm"
                        aria-label={`Preview ${account.accountName}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setPreviewAccount(account);
                          setIsPreview(true);
                        }}
                      >
                        <LuEye className="w-4 h-4" strokeWidth={1.65} />
                      </Button>

                      {isCreator && (
                        <Button
                          variant="danger"
                          size="sm"
                          aria-label={`Delete ${account.accountName}`}
                          className="!px-2.5 !min-w-9"
                          onClick={(e) => {
                            e.preventDefault();
                            handleDeleteAccount(account._id);
                          }}
                        >
                          <LuTrash2 className="w-4 h-4" strokeWidth={1.65} />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Nested Weak Glass Stats Row */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <GlassCard variant="weak" padding="none" className="px-2 py-3 sm:p-4 text-center min-w-0">
                      <LuIndianRupee
                        className="w-4 h-4 text-accent mx-auto mb-1.5"
                        strokeWidth={1.65}
                      />
                      <p className="text-[10px] sm:text-[11px] text-muted truncate">
                        Total Spent
                      </p>
                      <p className="text-[14px] sm:text-[16px] font-semibold text-ink mt-0.5 truncate">
                        ₹{account.totalSpend}
                      </p>
                    </GlassCard>

                    <GlassCard variant="weak" padding="none" className="px-2 py-3 sm:p-4 text-center min-w-0">
                      <LuUsers
                        className="w-4 h-4 text-ink mx-auto mb-1.5"
                        strokeWidth={1.65}
                      />
                      <p className="text-[10px] sm:text-[11px] text-muted truncate">
                        Members
                      </p>
                      <p className="text-[14px] sm:text-[16px] font-semibold text-ink mt-0.5">
                        {account.accountMembers.length}
                      </p>
                    </GlassCard>

                    <GlassCard variant="weak" padding="none" className="px-2 py-3 sm:p-4 text-center min-w-0">
                      <LuFileText
                        className="w-4 h-4 text-ink mx-auto mb-1.5"
                        strokeWidth={1.65}
                      />
                      <p className="text-[10px] sm:text-[11px] text-muted truncate">
                        Transactions
                      </p>
                      <p className="text-[14px] sm:text-[16px] font-semibold text-ink mt-0.5">
                        {account.totalTransaction ?? 0}
                      </p>
                    </GlassCard>
                  </div>
                </GlassCard>
              </Link>
            );
          })}

          {/* Create New Account Feature Tile */}
          {activeTab !== "joined" && (
            <div
              className="sense-stagger"
              style={{ "--stagger-index": filteredAccounts.length + 1 }}
            >
              <ImageCard
                to="/create-account"
                artwork="peach"
                title="Create New Account"
                subtitle="Start a new personal or shared expense group"
                showAction
                className="h-full min-h-[210px]"
              >
                <div className="p-6 flex items-center justify-center h-full pb-16">
                  <Orb size="lg">
                    <LuPlus className="w-6 h-6 text-[var(--text-on-accent)]" strokeWidth={1.85} />
                  </Orb>
                </div>
              </ImageCard>
            </div>
          )}
        </div>
      </div>

      {/* Preview Popup */}
      {preview && (
        <AccountPreview
          previewAccount={previewAccount}
          closePreview={() => {
            setIsPreview(false);
          }}
        />
      )}
    </>
  );
}
