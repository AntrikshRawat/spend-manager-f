import { GlassCard, Skeleton } from "../components/ui";

export const TransactionSkeleton = () => (
  <GlassCard variant="weak" padding="sm" className="space-y-3">
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 shrink-0" rounded="pill" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-28" rounded="pill" />
        <Skeleton className="h-3 w-20" rounded="pill" />
      </div>
      <Skeleton className="h-6 w-16" rounded="pill" />
    </div>
    <div className="flex gap-3">
      <Skeleton className="h-3 w-24" rounded="pill" />
      <Skeleton className="h-3 w-32" rounded="pill" />
    </div>
  </GlassCard>
);
