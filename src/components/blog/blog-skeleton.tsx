import { SkeletonBox } from "@/components/shop/skeletons";

export function BlogGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid gap-3">
          <SkeletonBox className="aspect-[4/3] rounded-2xl" />
          <SkeletonBox className="h-7 w-4/5" />
          <SkeletonBox className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}
