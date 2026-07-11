# Product Variant Image Selection Design

## Goal

Add previous/next navigation to the product gallery and let administrators optionally associate a product image with one or more product option values. When a customer changes the product selection, the most specific matching image becomes the active image without filtering the gallery.

## Current Context

- `product_images` stores an ordered product gallery with one primary image.
- Product variants are complete combinations stored in `product_variants` and `product_variant_options`.
- The storefront already tracks an active gallery index and renders thumbnails.
- The admin can upload, reorder, mark primary, and delete product images.
- Images currently have no relationship to option values or variants.

## Data Model

Add `product_image_option_values` with:

- `id`: serial primary key.
- `image_id`: UUID foreign key to `product_images.id`, cascading on delete.
- `option_type_id`: integer foreign key to `variant_option_types.id`, cascading on delete.
- `option_value_id`: integer foreign key to `variant_option_values.id`, cascading on delete.
- A unique constraint on `(image_id, option_type_id)` so one image cannot require two mutually exclusive values of the same option type.

All rows belonging to one image form a single AND condition. An image with no rows is a general gallery image and never triggers automatic switching.

Examples:

- `Diametru: 10 mm` matches every selected variant containing 10 mm.
- `Diametru: 10 mm` plus `Formă: Dumbells` matches only a selection containing both values.

No changes are required to the existing product variant structure.

## Matching and Priority

When option selections change:

1. Consider only associated images for which every required option type/value pair equals the current selection.
2. Prefer the image with the largest number of required pairs.
3. If several images have the same specificity, prefer the earliest image in the administrator-defined gallery order.
4. If no rule matches, retain the currently active image.

The resolver must support partial selections. A single-value rule can match as soon as that value is selected, while a multi-value rule matches only after all of its values are selected.

Manual thumbnail or arrow navigation remains in effect until the customer changes an option again. The next option change re-runs automatic matching.

## Admin Experience

Each existing image card gains an expandable section named `Schimbare automată după selecție`.

- The feature is disabled by default.
- Enabling it displays one optional selector for every option type available to the product.
- At least one value is required before saving an enabled rule.
- The saved card shows a summary such as `Automat: Diametru 10 mm · Formă Dumbells`.
- The rule can be edited or removed independently of the image.
- Existing image ordering remains the tie-breaker between rules of equal specificity.

The server validates that:

- the requester is an administrator;
- the image belongs to the requested product;
- every value belongs to its submitted option type;
- every option type is available to the product category;
- at least one real product variant contains the complete submitted condition.

Invalid rules return concise Romanian messages. Changing a product category may leave an old rule irrelevant, but it cannot affect the storefront because unmatched rules are ignored; the admin can clear or replace it.

## Storefront Experience

- Previous and next buttons overlay the main product image when the gallery contains at least two images.
- Navigation wraps from first to last and last to first.
- Buttons expose `Imaginea precedentă` and `Imaginea următoare` labels.
- Arrow Left and Arrow Right navigate while the gallery has keyboard focus.
- Controls are large enough for touch and positioned away from wishlist and promotion controls.
- Thumbnails always show the full product gallery.
- An automatic match changes only the active large image.
- A manual thumbnail or arrow selection does not alter the chosen product options.

When adding an item to the cart, use the selected rule image when one matches; otherwise use the product primary image. Wishlist entries continue using the primary product image because they do not capture a variant selection.

## Query and API Changes

- Extend product detail image DTOs with their associated option type/value pairs.
- Extend the admin edit-product query with the same assignments and pass available option types and variants to the image manager.
- Add an authenticated, rate-limited PATCH operation for one image's rule.
- Updating a rule replaces its assignment rows atomically.
- Deleting an image automatically deletes its rule rows through the foreign key cascade.
- Existing upload, ordering, primary-image, and deletion behavior remains unchanged.

## Error Handling

- Ignore unmatched or stale assignments in the storefront.
- Keep the previous admin state and display the server message when saving fails.
- Do not change the active image when no automatic rule matches.
- Preserve the placeholder behavior for products without uploaded images.

## Verification

Automated coverage should include:

- no assignment, a one-value assignment, and a multi-value assignment;
- specificity priority and gallery-order tie-breaking;
- partial and nonexistent selections;
- rule validation against real product variants;
- removal of assignments when an image is deleted;
- circular arrow and keyboard navigation;
- automatic switching after option changes;
- manual navigation persistence until the next option change;
- the matched image used in the cart payload;
- products with zero or one image.

Run the repository's unit tests, lint, and production build after implementation.

## Scope

In scope: Drizzle schema and migration, product/admin queries, image rule API, admin image manager, product gallery behavior, cart image selection, and focused tests.

Out of scope: filtering the thumbnail gallery, separate galleries per variant, changes to checkout, and changes to the variant model.
