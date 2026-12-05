import {
  LuBell,
  LuCheck,
  LuFileText,
  LuGithub,
  LuGlobe,
  LuMail,
  LuShieldCheck,
  LuSparkles,
  LuTrendingUp,
  LuUser,
  LuUsers,
} from "react-icons/lu";
import { Avatar, Badge, Button, GlassCard, Orb } from "../components/ui";

const KEY_FEATURES = [
  {
    title: "Shared Accounts",
    description:
      "Create and manage multiple shared accounts with friends and family",
    icon: LuUsers,
    tone: "peach",
  },
  {
    title: "Transaction Tracking",
    description:
      "Keep detailed records of every expense with timestamps and descriptions",
    icon: LuFileText,
    tone: "lavender",
  },
  {
    title: "Smart Settlements",
    description: "Easily settle payments and track who owes whom",
    icon: LuCheck,
    tone: "mint",
  },
  {
    title: "Real-time Updates",
    description:
      "Get instant notifications when transactions are added or settled",
    icon: LuBell,
    tone: "sky",
  },
  {
    title: "AI-Powered Insights",
    description:
      "Get intelligent summaries and spending patterns with AI analysis",
    icon: LuSparkles,
    tone: "pink",
  },
  {
    title: "Secure & Private",
    description:
      "Your financial data is encrypted and protected with industry-standard security",
    icon: LuShieldCheck,
    tone: "mint",
  },
  {
    title: "Personal Accounts",
    description: "Manage your individual expenses alongside shared accounts",
    icon: LuUser,
    tone: "peach",
  },
  {
    title: "Detailed Reports",
    description:
      "View comprehensive spending reports and transaction history",
    icon: LuTrendingUp,
    tone: "lavender",
  },
];

export default function About() {
  return (
    <div className="space-y-[var(--gap)] pb-6">
      {/* Header Bento Card */}
      <GlassCard
        dotTexture
        padding="lg"
        className="text-center sense-stagger"
        style={{ "--stagger-index": 0 }}
      >
        <div className="flex flex-col items-center gap-3">
          <Orb size="lg" />
          <h1 className="text-[26px] sm:text-[32px] font-semibold text-ink tracking-tight">
            About Spend Manager
          </h1>
          <p className="text-[14px] text-secondary max-w-2xl">
            Your ultimate companion for managing shared expenses and group
            finances
          </p>
        </div>
      </GlassCard>

      {/* Top Bento Row: Description + Developer */}
      <div className="sense-bento-grid grid-cols-1 lg:grid-cols-12">
        <GlassCard
          padding="lg"
          className="lg:col-span-7 flex flex-col justify-between gap-4 sense-stagger"
          style={{ "--stagger-index": 1 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Avatar size="md" tone="peach">
                <LuFileText className="w-5 h-5 text-ink" strokeWidth={1.65} />
              </Avatar>
              <h2 className="text-[18px] sm:text-[20px] font-semibold text-ink">
                What is Spend Manager?
              </h2>
            </div>
            <Badge variant="peach">Overview</Badge>
          </div>
          <p className="text-[14px] text-secondary leading-relaxed">
            <strong className="font-semibold text-ink">Spend Manager</strong> is
            a modern, intuitive web application designed to simplify the way you
            manage shared expenses. Whether you&apos;re splitting bills with
            roommates, tracking group expenses with friends, or managing family
            finances, Spend Manager provides a seamless experience to keep
            everyone on the same page. Create accounts, add members, track
            transactions, and manage payments all in one interface.
          </p>
        </GlassCard>

        {/* Developer Card */}
        <GlassCard
          variant="strong"
          dotTexture
          padding="lg"
          className="lg:col-span-5 flex flex-col justify-between gap-5 sense-stagger"
          style={{ "--stagger-index": 2 }}
        >
          <div className="flex items-center gap-4">
            <Avatar size="lg" tone="orb">
              AR
            </Avatar>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
                Developer
              </p>
              <h2 className="text-[18px] font-semibold text-ink">
                Antriksh Rawat
              </h2>
              <p className="text-[12px] text-secondary">Full Stack Developer</p>
            </div>
          </div>

          <p className="text-[13px] text-secondary leading-relaxed">
            Passionate about creating intuitive and powerful web applications
            that solve real-world problems. Spend Manager was built with the
            goal of making expense tracking simple and accessible to everyone.
          </p>

          <div className="flex flex-wrap gap-2">
            <a
              href="mailto:antrikshrawat2@gmail.com"
              className="sense-focus-ring rounded-pill"
            >
              <Button variant="secondary" size="sm" leadingIcon={LuMail}>
                Email
              </Button>
            </a>
            <a
              href="https://antrikshrawat.me"
              target="_blank"
              rel="noopener noreferrer"
              className="sense-focus-ring rounded-pill"
            >
              <Button variant="secondary" size="sm" leadingIcon={LuGlobe}>
                antrikshrawat.me
              </Button>
            </a>
            <a
              href="https://github.com/AntrikshRawat"
              target="_blank"
              rel="noopener noreferrer"
              className="sense-focus-ring rounded-pill"
            >
              <Button variant="secondary" size="sm" leadingIcon={LuGithub}>
                GitHub
              </Button>
            </a>
          </div>
        </GlassCard>
      </div>

      {/* Key Features Bento Grid */}
      <GlassCard
        padding="lg"
        className="sense-stagger"
        style={{ "--stagger-index": 3 }}
      >
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Orb size="sm" />
            <h2 className="text-[18px] sm:text-[20px] font-semibold text-ink">
              Key Features
            </h2>
          </div>
          <Badge variant="lavender">{KEY_FEATURES.length} capabilities</Badge>
        </div>

        <div className="sense-bento-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={item.title}
                variant="weak"
                hover
                padding="md"
                className="flex flex-col gap-3"
              >
                <Avatar size="sm" tone={item.tone}>
                  <Icon className="w-4 h-4 text-ink" strokeWidth={1.65} />
                </Avatar>
                <div>
                  <h3 className="text-[14px] font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-[12px] text-secondary mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
