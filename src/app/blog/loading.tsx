import { BlogGridSkeleton } from "@/components/blog/blog-skeleton";
import { PageSkeleton } from "@/components/shop/skeletons";

export default function Loading() {
  return (
    <PageSkeleton>
      <BlogGridSkeleton count={6} />
    </PageSkeleton>
  );
}
