import { useState } from "react";
import { LuSearch, LuTag, LuUser, LuUsers, LuX } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import debounce from "../functions/debounce";
import axiosInstance from "../functions/axiosInstance";
import useUserStore from "../store/useUserStore";
import useAccountStore from "../store/useAccountStore";
import { toast } from "react-toastify";
import {
  Avatar,
  Badge,
  Button,
  Divider,
  GlassCard,
  Input,
  Orb,
  PopoverSurface,
  SearchInput,
  TabGroup,
} from "../components/ui";

const createAccount = async (
  accountName,
  members,
  accountType,
  memberNames = [],
) => {
  try {
    const { data } = await axiosInstance.post(
      `${import.meta.env.VITE_BACKEND_URL}/account/create`,
      {
        acName: accountName,
        acMembers: members,
        accountType,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      },
    );
    const createdId =
      data?.account?._id ||
      data?.newAccount?._id ||
      data?.accountId ||
      data?._id;
    if (createdId && memberNames.length > 0) {
      useAccountStore
        .getState()
        .initAccountMemberOwes(createdId, memberNames);
    }
    await useAccountStore.getState().fetchAndUpdateAccounts();
    toast.success(data?.message);
    return true;
  } catch (err) {
    toast.error(
      err.response?.data?.message?.[0]?.msg ||
        err.response?.data?.message ||
        "Failed to create account.",
    );
    return false;
  }
};

export default function CreateAccount() {
  const [accountName, setAccountName] = useState("");
  const [members, setMembers] = useState([]);
  const [memberQuery, setMemberQuery] = useState("");
  const [error, setError] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const user = useUserStore((u) => u.user);
  const navigate = useNavigate();
  const [searchLoading, setSearchLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [accountType, setAccountType] = useState("shared");

  const filterList = (userlist, memberlist) => {
    return userlist.filter(
      (item) =>
        item.userName !== user.userName &&
        !memberlist.some((member) => member.userName === item.userName),
    );
  };

  const extractMemberIds = (memberList) => {
    return memberList
      .map((member) => member.id)
      .filter((id) => id !== undefined && id !== null && id !== "");
  };

  const searchUsers = debounce(async (query) => {
    if (!query.trim()) {
      setFilteredUsers([]);
      return;
    }
    try {
      setSearchLoading(true);
      const { data } = await axiosInstance.get(
        `${import.meta.env.VITE_BACKEND_URL}/auth/v1/filter`,
        {
          params: { search: query },
        },
      );
      const filtered = filterList(data.users, members);
      setFilteredUsers(filtered);
    } catch (err) {
      console.error("Error searching users:", err);
      setFilteredUsers([]);
    } finally {
      setSearchLoading(false);
    }
  }, 300);

  const handleMemberSearchChange = (value) => {
    setMemberQuery(value);
    searchUsers(value);
  };

  const handleUserSelect = (selectedUser) => {
    if (members.length >= 10) return;
    if (members.some((member) => member.id === selectedUser._id)) return;

    setMembers((prev) => [
      ...prev,
      {
        id: selectedUser._id,
        userName: selectedUser.userName,
      },
    ]);
    setMemberQuery("");
    setFilteredUsers([]);
  };

  const removeSelectedMember = (memberId) => {
    setMembers((prev) => prev.filter((member) => member.id !== memberId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountName.trim()) {
      setError("Account name is required.");
      return;
    }

    const allMemberNames =
      accountType === "shared"
        ? [user?.userName, ...members.map((member) => member.userName)].filter(
            Boolean,
          )
        : [user?.userName].filter(Boolean);

    if (accountType === "shared") {
      if (members.length === 0) {
        setError("Please select at least one member.");
        return;
      }
      const invalidMembers = members.filter((member) => !member.id);
      if (invalidMembers.length > 0) {
        setError("Please select valid usernames from the dropdown list.");
        return;
      }
      setError("");
      setCreateLoading(true);
      try {
        const created = await createAccount(
          accountName,
          extractMemberIds(members),
          accountType,
          allMemberNames,
        );
        if (created) navigate("/my-accounts");
      } catch (err) {
        toast.error(err?.message?.[0]?.msg || err?.message || "Failed to create account.");
      } finally {
        setCreateLoading(false);
      }
    } else {
      setError("");
      setCreateLoading(true);
      try {
        const created = await createAccount(
          accountName,
          [],
          accountType,
          allMemberNames,
        );
        if (created) navigate("/my-accounts");
      } catch (err) {
        toast.error(err?.message?.[0]?.msg || err?.message || "Failed to create account.");
      } finally {
        setCreateLoading(false);
      }
    }
  };

  return (
    <div className="max-w-lg mx-auto py-4 sm:py-8 sense-enter">
      <GlassCard padding="none" className="overflow-visible">
        {/* Header */}
        <div className="p-6 dot-texture border-b sense-divider flex items-center gap-3.5">
          <Orb size="md" />
          <div>
            <h1 className="text-[20px] sm:text-[24px] font-semibold text-ink tracking-tight">
              Create New Account
            </h1>
            <p className="text-[12px] text-secondary mt-0.5">
              Set up a personal or shared account
            </p>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Account Type Tabs */}
          <div className="flex justify-center">
            <TabGroup
              variant="track"
              value={accountType}
              onChange={setAccountType}
              className="w-full justify-center"
              items={[
                { value: "shared", label: "Shared", icon: LuUsers },
                { value: "personal", label: "Personal", icon: LuUser },
              ]}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-tile border border-[var(--error-border)] bg-[var(--error-bg)] px-4 py-3 text-error-text text-[12px] font-medium text-center"
            >
              {error}
            </div>
          )}

          <Input
            label="Account Name"
            labelIcon={LuTag}
            type="text"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="Enter account name"
            required
          />

          {/* Members Section */}
          {accountType === "shared" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pl-1">
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink">
                  <LuUsers className="w-4 h-4 text-muted" strokeWidth={1.6} />
                  Members
                </span>
                <Badge variant="peach">{members.length}/10</Badge>
              </div>

              <GlassCard
                variant="weak"
                padding="sm"
                className="relative overflow-visible space-y-3"
              >
                <div className="relative">
                  <SearchInput
                    value={memberQuery}
                    onChange={(e) => handleMemberSearchChange(e.target.value)}
                    onClear={() => {
                      setMemberQuery("");
                      setFilteredUsers([]);
                    }}
                    placeholder="Search and select members..."
                    disabled={members.length >= 10}
                    aria-label="Search members"
                  />

                  {memberQuery.trim() && (
                    <PopoverSurface className="absolute z-50 left-0 right-0 mt-2 max-h-56 overflow-y-auto overscroll-contain sense-enter">
                      {searchLoading ? (
                        <div className="flex items-center justify-center gap-2.5 p-4">
                          <span className="w-4 h-4 rounded-pill border-2 border-accent border-t-transparent animate-spin" />
                          <span className="text-[12px] text-muted">
                            Searching...
                          </span>
                        </div>
                      ) : filteredUsers.length > 0 ? (
                        <div className="divide-y sense-divider">
                          {filteredUsers.map((userItem, userIdx) => (
                            <button
                              type="button"
                              key={userItem._id || userIdx}
                              onClick={() => handleUserSelect(userItem)}
                              className="w-full px-4 py-2.5 hover:bg-glass-weak cursor-pointer flex items-center gap-3 text-left transition-colors duration-200 sense-focus-ring"
                            >
                              <Avatar
                                name={userItem.userName}
                                size="xs"
                                tone="lavender"
                              />
                              <span className="text-[13px] font-medium text-ink truncate">
                                {userItem.userName}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-3 text-[12px] text-muted flex items-center gap-2">
                          <LuSearch className="w-3.5 h-3.5" />
                          <span>No users found</span>
                        </div>
                      )}
                    </PopoverSurface>
                  )}
                </div>

                {members.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {members.map((member, idx) => (
                      <div
                        key={member.id || idx}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-pill bg-[var(--surface-white)]/65 border border-glass-border"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            name={member.userName}
                            size="xs"
                            tone="peach"
                          />
                          <span className="text-[13px] font-medium text-ink truncate">
                            {member.userName}
                          </span>
                        </div>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeSelectedMember(member.id)}
                          title={`Remove ${member.userName}`}
                          aria-label={`Remove ${member.userName}`}
                          className="!min-h-8 !px-2"
                        >
                          <LuX className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          )}

          <Divider />

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="secondary"
              to="/my-accounts"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              loading={createLoading}
              className="flex-1"
            >
              {createLoading ? "Creating..." : "Create Account"}
            </Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
