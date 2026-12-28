import { SkeletonBox } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <div className="mx-auto grid max-w-[52rem] gap-6 px-4 pb-24 pt-14 lg:px-6 lg:pb-32 lg:pt-20">
      <SkeletonBox className="h-14 w-4/5" />
      <SkeletonBox className="aspect-video rounded-2xl" />
      <SkeletonBox className="h-64" />
    </div>
  );
}
