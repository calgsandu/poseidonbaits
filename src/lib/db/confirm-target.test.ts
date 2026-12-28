import assert from "node:assert/strict";
import test from "node:test";
import { confirmTarget } from "./confirm-target";

const url = "postgresql://user:secret@ep-live.example.tech/shop";

test("wipes only the database that was named", () => {
  assert.doesNotThrow(() => confirmTarget(url, "ep-live.example.tech"));
  assert.throws(() => confirmTarget(url, undefined), /ep-live\.example\.tech/);
  assert.throws(() => confirmTarget(url, "ep-other.example.tech"));
});

test("never prints the password", () => {
  assert.throws(() => confirmTarget(url, "x"), (e: Error) => !e.message.includes("secret"));
});
