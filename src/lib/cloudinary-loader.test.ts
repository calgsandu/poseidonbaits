import assert from "node:assert/strict";
import test from "node:test";
import cloudinaryLoader from "./cloudinary-loader";

const SAMPLE =
  "https://res.cloudinary.com/demo/image/upload/v1788088515/poseidon/products/sample.png";

test("produces a cacheable WebP transform without dpr_auto", () => {
  const url = cloudinaryLoader({ src: SAMPLE, width: 480, quality: 75 });
  assert.equal(
    url,
    "https://res.cloudinary.com/demo/image/upload/f_webp,q_auto:good,c_limit,w_480/v1788088515/poseidon/products/sample.png",
  );
  assert.ok(!url.includes("dpr_auto"));
  assert.ok(!url.includes("f_auto"));
});

test("omitted quality matches Next.js default quality 75 for preloader hits", () => {
  assert.equal(
    cloudinaryLoader({ src: SAMPLE, width: 1080 }),
    cloudinaryLoader({ src: SAMPLE, width: 1080, quality: 75 }),
  );
});

test("replaces an existing transformation segment instead of stacking it", () => {
  const withExisting =
    "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800/v1788088515/poseidon/products/sample.png";
  assert.equal(
    cloudinaryLoader({ src: withExisting, width: 768 }),
    "https://res.cloudinary.com/demo/image/upload/f_webp,q_auto:good,c_limit,w_768/v1788088515/poseidon/products/sample.png",
  );
});

test("clamps excessive or invalid widths", () => {
  assert.ok(cloudinaryLoader({ src: SAMPLE, width: 4000 }).includes("w_1440"));
  assert.ok(cloudinaryLoader({ src: SAMPLE, width: 0 }).includes("w_480"));
});

test("leaves blob and data preview URLs untouched", () => {
  const blobUrl = "blob:http://localhost:3000/abc-123";
  const dataUrl = "data:image/png;base64,iVBORw0KGgo=";
  assert.equal(cloudinaryLoader({ src: blobUrl, width: 480 }), blobUrl);
  assert.equal(cloudinaryLoader({ src: dataUrl, width: 480 }), dataUrl);
});

test("appends width query parameter for local static assets", () => {
  assert.equal(
    cloudinaryLoader({ src: "/hero1.webp", width: 1080, quality: 75 }),
    "/hero1.webp?w=1080&q=75",
  );
});
