import {
  LuArrowUpRight,
  LuBell,
  LuFileText,
  LuIndianRupee,
  LuPlus,
  LuSparkles,
  LuStar,
  LuUsers,
} from "react-icons/lu";
import Footer from "../components/Footer";
import useUserStore from "../store/useUserStore";
import LottieAnimation from "../components/LottieAnimation";
import {
  Avatar,
  Badge,
  Button,
  GlassCard,
  ImageCard,
  Orb,
} from "../components/ui";

const STATS = [
  { label: "Active Users", value: "10K+", icon: LuUsers, tone: "peach" },
  { label: "Transactions", value: "50K+", icon: LuFileText, tone: "lavender" },
  { label: "Total Expenses", value: "₹1M+", icon: LuIndianRupee, tone: "mint" },
  { label: "User Rating", value: "4.9/5", icon: LuStar, tone: "pink" },
];

const FEATURES = [
  {
    title: "Group Accounts",
    description:
      "Create shared accounts with up to 6 members. Perfect for roommates, friends, or family members.",
    icon: LuUsers,
    tone: "peach",
    badge: "Collaboration",
  },
  {
    title: "Real-time Notifications",
    description:
      "Get instant notifications when members add new payments to your shared accounts.",
    icon: LuBell,
    tone: "lavender",
    badge: "Live Sync",
  },
  {
    title: "Expense Tracking",
    description:
      "Track individual and group spending. See who spent what and monitor total expenses.",
    icon: LuIndianRupee,
    tone: "mint",
    badge: "Clarity",
  },
  {
    title: "AI Analyzer",
    description:
      "Automatically summarizes account activity — who paid, who spent, and who owes whom.",
    icon: LuSparkles,
    tone: "pink",
    badge: "Smart Insights",
  },
];

const STEPS = [
  {
    step: "1",
    title: "Create an Account",
    description:
      "Sign up and create your profile. It takes less than a minute to get started.",
  },
  {
    step: "2",
    title: "Add Group Members",
    description: "Invite up to 6 members to join your shared expense group.",
  },
  {
    step: "3",
    title: "Start Tracking",
    description: "Begin adding expenses and let the app handle the rest.",
  },
];

export default function HomePage() {
  const user = useUserStore((u) => u.user);
  const displayName = user?.firstName || user?.userName;

  return (
    <div className="space-y-[var(--gap)]">
      {/* Hero Bento Grid */}
      <div className="sense-bento-grid grid-cols-1 lg:grid-cols-12">
        {/* Main Hero Greeting Card */}
        <GlassCard
          dotTexture
          padding="lg"
          className="lg:col-span-7 flex flex-col justify-between sense-stagger"
          style={{ "--stagger-index": 0 }}
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <Badge variant="peach" icon={LuSparkles}>
                Smart Expense Sharing
              </Badge>
              <Orb size="md" />
            </div>

            <h1 className="text-[26px] sm:text-[34px] font-normal text-ink tracking-tight leading-tight">
              {displayName ? (
                <>
                  Welcome back,{" "}
                  <strong className="font-semibold">{displayName}</strong>.
                  <span className="block mt-1">
                    Manage your shared expenses with ease
                  </span>
                </>
              ) : (
                <>
                  Manage your{" "}
                  <strong className="font-semibold">shared expenses</strong>{" "}
                  with ease
                </>
              )}
            </h1>

            <p className="mt-4 text-[14px] sm:text-[15px] text-secondary leading-relaxed max-w-xl">
              Track shared expenses, split bills, and manage group finances
              effortlessly. Perfect for roommates, friends, and family.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              to={!user ? "/signup" : "/create-account"}
              leadingIcon={LuPlus}
            >
              Get Started
            </Button>
            <Button
              variant="secondary"
              size="lg"
              to={!user ? "/login" : "/my-accounts"}
              trailingIcon={LuArrowUpRight}
            >
              View Accounts
            </Button>
          </div>
        </GlassCard>

        {/* Hero Artwork & Animation Tile */}
        <div
          className="lg:col-span-5 sense-stagger"
          style={{ "--stagger-index": 1 }}
        >
          <ImageCard
            artwork="peach"
            title="Live Expense Workspace"
            subtitle="Split bills & settle balances effortlessly"
            to={!user ? "/signup" : "/my-accounts"}
            showAction
            className="h-full min-h-[280px] sm:min-h-[320px]"
          >
            <div className="h-full flex items-center justify-center p-6 pb-16">
              <div className="w-full max-w-[260px]">
                <LottieAnimation />
              </div>
            </div>
          </ImageCard>
        </div>
      </div>

      {/* Quick Shortcut Feature Tiles + Stats */}
      <div className="sense-bento-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <GlassCard
              key={stat.label}
              hover
              padding="md"
              className="flex items-center justify-between gap-4 sense-stagger"
              style={{ "--stagger-index": idx + 2 }}
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                  {stat.label}
                </p>
                <p className="text-[24px] font-semibold text-ink mt-1">
                  {stat.value}
                </p>
              </div>
              <Avatar size="md" tone={stat.tone}>
                <Icon className="w-4 h-4 text-ink" strokeWidth={1.65} />
              </Avatar>
            </GlassCard>
          );
        })}
      </div>

      {/* Features Bento Grid */}
      <section className="space-y-[var(--gap)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
              Features
            </p>
            <h2 className="text-[22px] sm:text-[26px] font-semibold text-ink tracking-tight mt-1">
              Everything you need to manage shared expenses
            </h2>
          </div>
          <Badge variant="lavender">All-in-one Workspace</Badge>
        </div>

        <div className="sense-bento-grid grid-cols-1 md:grid-cols-12">
          {/* Two visual ImageCard shortcuts */}
          <ImageCard
            artwork="pink"
            title="Create Shared Group"
            subtitle="Invite roommates or travel buddies"
            to={!user ? "/signup" : "/create-account"}
            showAction
            className="md:col-span-5 min-h-[200px] sense-stagger"
            style={{ "--stagger-index": 6 }}
          />
          <ImageCard
            artwork="mint"
            title="Track Monthly Limits"
            subtitle="Stay on top of personal budgets"
            to={!user ? "/login" : "/my-accounts"}
            showAction
            className="md:col-span-7 min-h-[200px] sense-stagger"
            style={{ "--stagger-index": 7 }}
          />

          {/* Four detailed feature GlassCards */}
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <GlassCard
                key={feature.title}
                hover
                dotTexture={idx === 0 || idx === 3}
                padding="md"
                className="md:col-span-6 flex flex-col justify-between gap-4 sense-stagger"
                style={{ "--stagger-index": idx + 8 }}
              >
                <div className="flex items-start justify-between gap-3">
                  <Avatar size="md" tone={feature.tone}>
                    <Icon className="w-5 h-5 text-ink" strokeWidth={1.65} />
                  </Avatar>
                  <Badge variant={feature.tone}>{feature.badge}</Badge>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* How It Works Bento Section */}
      <section className="space-y-[var(--gap)]">
        <div className="px-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
            How It Works
          </p>
          <h2 className="text-[22px] sm:text-[26px] font-semibold text-ink tracking-tight mt-1">
            Get started in three simple steps
          </h2>
        </div>

        <div className="sense-bento-grid grid-cols-1 md:grid-cols-3">
          {STEPS.map((item, idx) => (
            <GlassCard
              key={item.step}
              hover
              padding="md"
              className="flex flex-col gap-4 sense-stagger"
              style={{ "--stagger-index": idx + 12 }}
            >
              <Orb size="md" className="text-[14px]">
                {item.step}
              </Orb>
              <div>
                <h3 className="text-[16px] font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] text-secondary leading-relaxed">
                  {item.description}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
