import assert from "node:assert/strict";
import test from "node:test";
import { parseSocialLink } from "./social-links";

test("accepts an address with or without https", () => {
  assert.equal(parseSocialLink(" facebook.com/poseidon "), "https://facebook.com/poseidon");
  assert.equal(parseSocialLink("http://wa.me/37379041210"), "https://wa.me/37379041210");
  assert.equal(parseSocialLink("  "), "");
});

test("refuses anything that is not a web page", () => {
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "poseidon", "a b.com", "https://x@evil.com"]) {
    assert.equal(parseSocialLink(bad), null, bad);
  }
});
