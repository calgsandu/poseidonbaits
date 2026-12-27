import { PageSkeleton, SkeletonBox } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="grid gap-6">
        <SkeletonBox className="h-64" />
        <SkeletonBox className="h-64" />
      </div>
    </PageSkeleton>
  );
}
