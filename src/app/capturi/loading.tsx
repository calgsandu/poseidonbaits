import { PageSkeleton, SkeletonBox } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <SkeletonBox className="h-[60vh] rounded-2xl" />
    </PageSkeleton>
  );
}
