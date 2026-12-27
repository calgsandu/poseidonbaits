import { ProductDetailSkeleton } from "@/components/shop/skeletons";

export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 lg:px-6 lg:pt-20">
      <ProductDetailSkeleton />
    </div>
  );
}
