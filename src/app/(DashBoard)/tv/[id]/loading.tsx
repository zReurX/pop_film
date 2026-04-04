import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse p-4 md:p-8">
      {/* Hero Section Skeleton */}
      <div className="relative h-[60vh] w-full bg-muted rounded-3xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-background via-muted/50 to-transparent flex items-center p-8 md:p-16">
          <div className="space-y-6 max-w-2xl">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-16 w-3/4 md:w-full" />
            <Skeleton className="h-24 w-full" />
            <div className="flex gap-4">
              <Skeleton className="h-14 w-40 rounded-full" />
              <Skeleton className="h-14 w-40 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Rows Skeleton */}
      <div className="space-y-12">
        <section>
          <Skeleton className="h-8 w-64 mb-6" />
          <div className="flex gap-4 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-[300px] min-w-[200px] rounded-2xl" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
