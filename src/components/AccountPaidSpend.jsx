import { Avatar, Badge, GlassCard, OrbLoader } from "./ui";

const AccountPaidSpend = ({
  accountMembers,
  paidSpendLoading,
  paidSpendSummery,
}) => {
  const paidSummary = paidSpendSummery?.paidSummary || {};
  const expenseSummary = paidSpendSummery?.expenseSummary || {};

  return (
    <div className="sense-bento-grid grid-cols-1 md:grid-cols-2">
      {/* Paid Section */}
      <GlassCard padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b sense-divider flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-pill bg-pastel-mint" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-ink">Paid</h2>
          </div>
          <Badge variant="mint">Contributions</Badge>
        </div>

        <div className="p-5">
          {paidSpendLoading ? (
            <OrbLoader size="md" label="Loading paid data..." className="py-8" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {accountMembers?.map((member) => (
                <GlassCard
                  key={member}
                  variant="weak"
                  hover
                  padding="sm"
                  className="flex flex-col items-center text-center gap-2"
                >
                  <Avatar name={member} size="md" tone="mint" />
                  <p className="text-[13px] font-medium text-ink truncate w-full">
                    {member}
                  </p>
                  <p className="text-[17px] font-semibold text-ink">
                    ₹{paidSummary[member] ?? 0}
                  </p>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </GlassCard>

      {/* Spend Section */}
      <GlassCard padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b sense-divider flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-pill bg-pastel-lavender" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-ink">Spend</h2>
          </div>
          <Badge variant="lavender">Share</Badge>
        </div>

        <div className="p-5">
          {paidSpendLoading ? (
            <OrbLoader size="md" label="Loading spend data..." className="py-8" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {accountMembers.map((member) => (
                <GlassCard
                  key={member}
                  variant="weak"
                  hover
                  padding="sm"
                  className="flex flex-col items-center text-center gap-2"
                >
                  <Avatar name={member} size="md" tone="lavender" />
                  <p className="text-[13px] font-medium text-ink truncate w-full">
                    {member}
                  </p>
                  <p className="text-[17px] font-semibold text-ink">
                    ₹{expenseSummary[member] ?? 0}
                  </p>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default AccountPaidSpend;
