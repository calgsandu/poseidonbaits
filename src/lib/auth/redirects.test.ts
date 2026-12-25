import assert from "node:assert/strict";
import test from "node:test";
import { getSafeRedirectPath } from "./redirects";

test("keeps paths on this site", () => {
  assert.equal(getSafeRedirectPath("/checkout?x=1#a"), "/checkout?x=1#a");
});

test("never returns an address on another site", () => {
  for (const value of [
    "//evil.com",
    "https://evil.com",
    "/.//evil.com",
    "/a/..//evil.com",
    "/\\evil.com",
    "/.\\/evil.com",
  ]) {
    const path = getSafeRedirectPath(value);
    assert.equal(
      new URL(path, "https://shop.test").origin,
      "https://shop.test",
      `${value} -> ${path}`,
    );
  }
});
