import { PageSkeleton, SkeletonBox } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="grid gap-12 lg:grid-cols-2">
        <SkeletonBox className="h-80" />
        <SkeletonBox className="h-80" />
      </div>
    </PageSkeleton>
  );
}
