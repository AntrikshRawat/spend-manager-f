import { GlassCard, Skeleton } from "../components/ui";

export const AccountSkeleton = () => (
  <GlassCard padding="md">
    <div className="flex justify-between items-start mb-6 gap-4">
      <div className="space-y-2.5 flex-1">
        <Skeleton className="h-6 w-44" rounded="pill" />
        <Skeleton className="h-5 w-24" rounded="pill" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="w-10 h-10" rounded="pill" />
        <Skeleton className="w-10 h-10" rounded="pill" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-3">
      {[0, 1, 2].map((item) => (
        <GlassCard key={item} variant="weak" padding="sm" className="text-center space-y-2">
          <Skeleton className="h-3 w-14 mx-auto" rounded="pill" />
          <Skeleton className="h-6 w-12 mx-auto" rounded="pill" />
        </GlassCard>
      ))}
    </div>
  </GlassCard>
);
