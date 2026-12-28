import { ProductGridSkeleton, PageSkeleton } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <ProductGridSkeleton />
    </PageSkeleton>
  );
}
