# Product Variant Image Selection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add circular product-gallery navigation and optional, specificity-based automatic image selection from product option values.

**Architecture:** Store each image's AND condition in a normalized join table keyed by image and option type. Resolve matching images with a pure utility shared by the client component, while the admin API validates conditions against the product's actual category options and variants before replacing assignments atomically.

**Tech Stack:** Next.js App Router, React 19, TypeScript strict mode, Drizzle ORM, PostgreSQL/Neon, Zod, Tailwind CSS 4, Node's built-in test runner through `tsx`.

## Global Constraints

- Automatic matching changes only the active large image; all thumbnails remain visible.
- The matching rule with the greatest number of required values wins; gallery order breaks ties.
- When no rule matches, retain the current active image.
- Manual navigation persists until an option selection changes.
- Images without assignments are general images and never trigger automatic switching.
- Admin copy and errors are in Romanian.
- Existing gallery upload, primary selection, ordering, and deletion behavior must remain intact.
- Do not modify the product variant model or checkout.

---

### Task 1: Pure Image Rule Resolver

**Files:**
- Create: `src/lib/product-image-rules.ts`
- Create: `src/lib/product-image-rules.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `findMatchingImageIndex(images, selected): number | null`
- Produces: `getAdjacentImageIndex(current, count, direction): number`
- Image input contains `sortOrder` and `optionValues: { optionTypeId: number; optionValueId: number }[]`.

- [ ] **Step 1: Add the test command and failing resolver tests**

```json
"test": "tsx --test src/**/*.test.ts"
```

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { findMatchingImageIndex, getAdjacentImageIndex } from "./product-image-rules";

const images = [
  { sortOrder: 0, optionValues: [] },
  { sortOrder: 1, optionValues: [{ optionTypeId: 1, optionValueId: 10 }] },
  {
    sortOrder: 2,
    optionValues: [
      { optionTypeId: 1, optionValueId: 10 },
      { optionTypeId: 2, optionValueId: 20 },
    ],
  },
];

test("prefers the most specific matching image", () => {
  assert.equal(findMatchingImageIndex(images, { 1: 10, 2: 20 }), 2);
});

test("uses gallery order for equal specificity", () => {
  assert.equal(
    findMatchingImageIndex(
      [images[1], { sortOrder: 3, optionValues: images[1].optionValues }],
      { 1: 10 },
    ),
    0,
  );
});

test("ignores general images and returns null without a match", () => {
  assert.equal(findMatchingImageIndex(images, { 1: 99 }), null);
});

test("wraps adjacent image indexes", () => {
  assert.equal(getAdjacentImageIndex(0, 3, -1), 2);
  assert.equal(getAdjacentImageIndex(2, 3, 1), 0);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `pnpm test`

Expected: FAIL because `src/lib/product-image-rules.ts` does not exist.

- [ ] **Step 3: Implement the pure resolver**

```ts
export type ImageOptionValue = {
  optionTypeId: number;
  optionValueId: number;
};

export type RuleImage = {
  sortOrder: number;
  optionValues: ImageOptionValue[];
};

export function findMatchingImageIndex(
  images: RuleImage[],
  selected: Record<number, number | null>,
): number | null {
  let best: { index: number; specificity: number; sortOrder: number } | null = null;
  images.forEach((image, index) => {
    if (image.optionValues.length === 0) return;
    const matches = image.optionValues.every(
      (value) => selected[value.optionTypeId] === value.optionValueId,
    );
    if (!matches) return;
    const candidate = {
      index,
      specificity: image.optionValues.length,
      sortOrder: image.sortOrder,
    };
    if (
      !best ||
      candidate.specificity > best.specificity ||
      (candidate.specificity === best.specificity &&
        candidate.sortOrder < best.sortOrder)
    ) best = candidate;
  });
  return best?.index ?? null;
}

export function getAdjacentImageIndex(
  current: number,
  count: number,
  direction: -1 | 1,
): number {
  if (count <= 0) return 0;
  return (current + direction + count) % count;
}
```

- [ ] **Step 4: Run tests and type-check through lint**

Run: `pnpm test && pnpm lint src/lib/product-image-rules.ts src/lib/product-image-rules.test.ts`

Expected: all tests pass and ESLint exits 0.

- [ ] **Step 5: Commit the utility**

```bash
git add package.json src/lib/product-image-rules.ts src/lib/product-image-rules.test.ts
git commit -m "test: cover product image selection rules"
```

### Task 2: Persist Image Option Assignments

**Files:**
- Modify: `src/lib/db/schema.ts`
- Create: `drizzle/migrations/0007_product_image_option_values.sql`
- Modify: `drizzle/migrations/meta/_journal.json` only if generated by Drizzle Kit

**Interfaces:**
- Produces: `productImageOptionValues` Drizzle table.
- Consumes: existing `productImages`, `variantOptionTypes`, and `variantOptionValues` tables.

- [ ] **Step 1: Add the schema table and relations**

```ts
export const productImageOptionValues = pgTable(
  "product_image_option_values",
  {
    id: serial("id").primaryKey(),
    imageId: uuid("image_id")
      .notNull()
      .references(() => productImages.id, { onDelete: "cascade" }),
    optionTypeId: integer("option_type_id")
      .notNull()
      .references(() => variantOptionTypes.id, { onDelete: "cascade" }),
    optionValueId: integer("option_value_id")
      .notNull()
      .references(() => variantOptionValues.id, { onDelete: "cascade" }),
  },
  (t) => [unique().on(t.imageId, t.optionTypeId)],
);
```

Add `optionValues: many(productImageOptionValues)` to image relations and one-side relations back to image, type, and value.

- [ ] **Step 2: Generate the migration**

Run: `pnpm db:generate`

Expected: a migration creates the table, three foreign keys, and the unique constraint without altering unrelated tables.

- [ ] **Step 3: Inspect and validate generated SQL**

Run: `git diff --check && rg -n "product_image_option_values" drizzle src/lib/db/schema.ts`

Expected: schema and migration both contain the new table; no whitespace errors.

- [ ] **Step 4: Commit persistence changes**

```bash
git add src/lib/db/schema.ts drizzle/migrations
git commit -m "feat: persist product image option rules"
```

### Task 3: Admin Rule API and Editor

**Files:**
- Modify: `src/app/admin/produse/[id]/page.tsx`
- Modify: `src/components/admin/product-form.tsx`
- Modify: `src/components/admin/product-images-manager.tsx`
- Modify: `src/app/api/admin/products/[id]/images/[imageId]/route.ts`

**Interfaces:**
- Consumes: `productImageOptionValues` and the edit page's existing option/variant data.
- Produces: `PATCH /api/admin/products/:productId/images/:imageId` with body `{ optionValues: [{ optionTypeId, optionValueId }] }`.
- An empty `optionValues` array disables automatic switching.

- [ ] **Step 1: Load image assignments in the edit-product page**

Select all assignments for `imageRows`, attach them as `optionValues`, and pass the product option types and existing variant option pairs into `ProductForm` and `ProductImagesManager`.

```ts
type ProductImage = {
  id: string;
  url: string;
  publicId: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  optionValues: { optionTypeId: number; optionValueId: number }[];
};
```

- [ ] **Step 2: Add PATCH validation and transactional replacement**

Use this request schema:

```ts
const imageRuleSchema = z.object({
  optionValues: z
    .array(z.object({
      optionTypeId: z.number().int().positive(),
      optionValueId: z.number().int().positive(),
    }))
    .max(20)
    .refine(
      (rows) => new Set(rows.map((row) => row.optionTypeId)).size === rows.length,
      "Alege cel mult o valoare pentru fiecare tip.",
    ),
});
```

Verify the image belongs to the product, values belong to their submitted types and product category, and at least one product variant contains every submitted pair. In `db.transaction`, delete existing rows for the image and insert the validated rows. Return the saved array.

- [ ] **Step 3: Add the optional admin controls**

For each image, render an expandable `Schimbare automată după selecție` editor. Maintain local selections keyed by option type, require at least one selection when enabled, PATCH the image endpoint, then update local state and show `Automat: ...` on success. Clearing the toggle submits an empty array.

- [ ] **Step 4: Verify focused admin files**

Run: `pnpm lint 'src/app/admin/produse/[id]/page.tsx' src/components/admin/product-form.tsx src/components/admin/product-images-manager.tsx 'src/app/api/admin/products/[id]/images/[imageId]/route.ts'`

Expected: ESLint exits 0.

- [ ] **Step 5: Commit the admin feature**

```bash
git add 'src/app/admin/produse/[id]/page.tsx' src/components/admin/product-form.tsx src/components/admin/product-images-manager.tsx 'src/app/api/admin/products/[id]/images/[imageId]/route.ts'
git commit -m "feat: manage product image option rules"
```

### Task 4: Storefront Automatic Selection and Gallery Navigation

**Files:**
- Modify: `src/lib/db/queries.ts`
- Modify: `src/components/shop/product-detail.tsx`

**Interfaces:**
- Consumes: `findMatchingImageIndex`, `getAdjacentImageIndex`, and image assignment rows.
- Extends: `ProductDetailImage` with `sortOrder` and `optionValues`.

- [ ] **Step 1: Return assignments in `getProductBySlug`**

Load `product_image_option_values` for the product's image IDs and map each row into the matching `ProductDetailImage`:

```ts
export type ProductDetailImage = {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
  optionValues: { optionTypeId: number; optionValueId: number }[];
};
```

- [ ] **Step 2: Synchronize option changes to the active image**

Keep manual gallery navigation independent. In `toggleValue`, calculate the next selection, call `findMatchingImageIndex(images, nextSelection)`, and update `activeImage` only when the resolver returns an index.

- [ ] **Step 3: Add circular overlay controls and keyboard navigation**

Import `ChevronLeft` and `ChevronRight`. Make the image container focusable with `tabIndex={images.length > 1 ? 0 : undefined}` and handle Arrow Left/Right. Overlay two accessible buttons that call `getAdjacentImageIndex` and appear only for multiple images.

- [ ] **Step 4: Use the matched image in cart payloads**

Derive the cart image from the matching rule for the current selection, falling back to `images[0].url`. Keep wishlist image behavior on the primary image.

- [ ] **Step 5: Run tests and focused lint**

Run: `pnpm test && pnpm lint src/lib/db/queries.ts src/components/shop/product-detail.tsx src/lib/product-image-rules.ts`

Expected: all tests pass and ESLint exits 0.

- [ ] **Step 6: Commit storefront behavior**

```bash
git add src/lib/db/queries.ts src/components/shop/product-detail.tsx
git commit -m "feat: switch product images from option selections"
```

### Task 5: Full Verification

**Files:**
- Modify only files requiring fixes discovered during verification.

**Interfaces:**
- Verifies all interfaces produced in Tasks 1–4.

- [ ] **Step 1: Run automated tests**

Run: `pnpm test`

Expected: all Node tests pass.

- [ ] **Step 2: Run repository lint**

Run: `pnpm lint`

Expected: ESLint exits 0 with no errors.

- [ ] **Step 3: Run production build**

Run: `pnpm build`

Expected: Next.js production build and TypeScript validation complete successfully.

- [ ] **Step 4: Check migration and worktree boundaries**

Run: `git diff --check && git status --short`

Expected: no whitespace errors; pre-existing changes to `next.config.ts`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml` remain untouched.

- [ ] **Step 5: Commit verification fixes if needed**

```bash
git add src/lib/product-image-rules.ts src/lib/product-image-rules.test.ts src/lib/db/schema.ts src/lib/db/queries.ts src/components/admin/product-form.tsx src/components/admin/product-images-manager.tsx src/components/shop/product-detail.tsx 'src/app/admin/produse/[id]/page.tsx' 'src/app/api/admin/products/[id]/images/[imageId]/route.ts' drizzle/migrations package.json
git commit -m "fix: harden product image selection"
```
