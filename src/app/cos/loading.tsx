import { CartViewSkeleton, PageSkeleton } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <CartViewSkeleton />
    </PageSkeleton>
  );
}
