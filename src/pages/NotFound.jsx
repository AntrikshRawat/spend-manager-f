import { LuCompass } from "react-icons/lu";
import { EmptyState, GlassCard } from "../components/ui";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto py-12 sense-enter">
      <GlassCard dotTexture padding="lg">
        <EmptyState
          icon={LuCompass}
          title="404 — Page Not Found"
          description="Sorry, the page you are looking for does not exist or has been moved."
          actionLabel="Go Home"
          actionTo="/"
        />
      </GlassCard>
    </div>
  );
}
