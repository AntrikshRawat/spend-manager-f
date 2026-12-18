import { create } from "zustand";
import { persist } from "zustand/middleware";
import axiosInstance from "../functions/axiosInstance";
import useUserStore from "./useUserStore";

const roundAmount = (value) => Math.round(Number(value || 0) * 100) / 100;

const buildZeroOwesMap = (memberNames = []) => {
  const owesMap = {};
  memberNames.forEach((name) => {
    if (name) owesMap[name] = 0;
  });
  return owesMap;
};

const computeBalancesFromSummary = (memberNames = [], paidSpendData = {}) => {
  const paidSummary = paidSpendData?.paidSummary || {};
  const expenseSummary = paidSpendData?.expenseSummary || {};
  const owesMap = {};
  const netMap = {};

  memberNames.forEach((name) => {
    if (!name) return;
    const paid = Number(paidSummary[name] ?? 0);
    const spend = Number(expenseSummary[name] ?? 0);
    netMap[name] = roundAmount(paid - spend);
    owesMap[name] = Math.max(0, roundAmount(spend - paid));
  });

  return { owesMap, netMap };
};

const resolveAccountMemberNames = async (account) => {
  const rawMembers = account?.accountMembers;
  if (!Array.isArray(rawMembers) || rawMembers.length === 0) {
    return [];
  }

  if (rawMembers.every((member) => typeof member === "object" && member?.userName)) {
    return rawMembers.map((member) => member.userName).filter(Boolean);
  }

  const userIds = rawMembers
    .map((member) => (typeof member === "string" ? member : member?._id))
    .filter(Boolean);

  if (userIds.length === 0) {
    return [];
  }

  const currentUser = useUserStore.getState().user;
  if (
    userIds.length === 1 &&
    currentUser?._id &&
    userIds[0] === currentUser._id &&
    currentUser?.userName
  ) {
    return [currentUser.userName];
  }

  const { data } = await axiosInstance.post(
    `${import.meta.env.VITE_BACKEND_URL}/auth/v1/usernames`,
    { userIds },
    { withCredentials: true },
  );

  return Array.isArray(data) ? data.filter(Boolean) : [];
};

const fetchAccountBalances = async (account, memberNames) => {
  if (account?.accountType === "personal" || account?.totalTransaction === 0) {
    const zeroMap = buildZeroOwesMap(memberNames);
    return { owesMap: zeroMap, netMap: { ...zeroMap } };
  }

  const { data } = await axiosInstance.post(
    `${import.meta.env.VITE_BACKEND_URL}/payment/paidspend`,
    { accountMembers: memberNames },
    {
      params: { accountId: account._id },
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    },
  );

  return computeBalancesFromSummary(memberNames, data);
};

let latestFetchId = 0;

const useAccountStore = create(
  persist(
    (set, get) => ({
      createdAccounts: null,
      joinedAccounts: null,
      monthlyLimits: {}, // format: { [accountId]: { [monthName]: limit, [monthKey]: limit } }
      memberOwes: {}, // format: { [accountId]: { [userName]: amountOwed } }
      memberNetBalances: {}, // format: { [accountId]: { [userName]: paidMinusSpend } }

      setMonthlyLimit: (accountId, monthName, limit, monthKey) => {
        set((state) => ({
          monthlyLimits: {
            ...state.monthlyLimits,
            [accountId]: {
              ...(state.monthlyLimits?.[accountId] || {}),
              [monthName]: Number(limit),
              ...(monthKey ? { [monthKey]: Number(limit) } : {}),
            },
          },
        }));
      },

      getMonthlyLimit: (accountId, monthNameOrKey) => {
        const state = useAccountStore.getState();
        return state.monthlyLimits?.[accountId]?.[monthNameOrKey] ?? null;
      },

      initAccountMemberOwes: (accountId, memberNames = []) => {
        if (!accountId) return;
        const zeroMap = buildZeroOwesMap(memberNames);
        set((state) => ({
          memberOwes: {
            ...state.memberOwes,
            [accountId]: zeroMap,
          },
          memberNetBalances: {
            ...state.memberNetBalances,
            [accountId]: { ...zeroMap },
          },
        }));
      },

      getAccountMemberOwes: (accountId) => {
        const state = useAccountStore.getState();
        return state.memberOwes?.[accountId] || {};
      },

      syncAccountMemberOwes: async (accountId, memberNames = []) => {
        if (!accountId) return;
        try {
          const allAccounts = [
            ...(get().createdAccounts || []),
            ...(get().joinedAccounts || []),
          ];
          const matchedAccount = allAccounts.find(
            (acc) => acc?._id === accountId,
          );

          const resolvedNames =
            memberNames.length > 0
              ? memberNames
              : matchedAccount
                ? await resolveAccountMemberNames(matchedAccount)
                : Object.keys(get().memberOwes?.[accountId] || {});

          if (resolvedNames.length === 0) return;

          const { owesMap, netMap } = await fetchAccountBalances(
            { _id: accountId, accountType: matchedAccount?.accountType },
            resolvedNames,
          );

          set((state) => ({
            memberOwes: {
              ...state.memberOwes,
              [accountId]: owesMap,
            },
            memberNetBalances: {
              ...state.memberNetBalances,
              [accountId]: netMap,
            },
          }));
        } catch (error) {
          console.error(
            `Error syncing member owes for account ${accountId}:`,
            error,
          );
        }
      },

      fetchAndUpdateAccounts: async () => {
        const fetchId = ++latestFetchId;
        try {
          const { data } = await axiosInstance.get(
            `${import.meta.env.VITE_BACKEND_URL}/account/getaccounts`,
            {
              headers: { "Content-Type": "application/json" },
              withCredentials: true,
            },
          );
          if (fetchId !== latestFetchId) return;

          const { created = [], joined = [] } = data || {};
          set({ createdAccounts: created, joinedAccounts: joined });

          const accountMap = new Map();
          [...created, ...joined].forEach((acc) => {
            if (acc?._id && !accountMap.has(acc._id)) {
              accountMap.set(acc._id, acc);
            }
          });
          const uniqueAccounts = Array.from(accountMap.values());

          const syncedEntries = await Promise.all(
            uniqueAccounts.map(async (acc) => {
              try {
                const memberNames = await resolveAccountMemberNames(acc);
                if (memberNames.length === 0) {
                  return [
                    acc._id,
                    {
                      owesMap: get().memberOwes?.[acc._id] || {},
                      netMap: get().memberNetBalances?.[acc._id] || {},
                    },
                  ];
                }

                const balances = await fetchAccountBalances(acc, memberNames);
                return [acc._id, balances];
              } catch (err) {
                console.error(
                  `Error syncing member owes for account ${acc?._id}:`,
                  err,
                );
                return [
                  acc._id,
                  {
                    owesMap: get().memberOwes?.[acc._id] || {},
                    netMap: get().memberNetBalances?.[acc._id] || {},
                  },
                ];
              }
            }),
          );

          if (fetchId !== latestFetchId) return;

          const nextMemberOwes = {};
          const nextMemberNetBalances = {};
          syncedEntries.forEach(([id, balances]) => {
            if (id) {
              nextMemberOwes[id] = balances.owesMap;
              nextMemberNetBalances[id] = balances.netMap;
            }
          });

          set({
            memberOwes: nextMemberOwes,
            memberNetBalances: nextMemberNetBalances,
          });
        } catch (error) {
          if (fetchId !== latestFetchId) return;
          console.error("Error fetching accounts:", error);
          set({ createdAccounts: null, joinedAccounts: null });
        }
      },

      clearAccounts: () => {
        latestFetchId++;
        set({
          createdAccounts: null,
          joinedAccounts: null,
          memberOwes: {},
          memberNetBalances: {},
        });
      },
    }),
    { name: "account-storage" }, // localStorage key
  ),
);

export default useAccountStore;
