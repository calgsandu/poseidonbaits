import assert from "node:assert/strict";
import test from "node:test";
import { toPlainText, toRichHtml } from "./rich-text";
import { sanitizeRichText } from "./rich-text-sanitize";
import { SHIPPING } from "./constants";
import { getSitePageDefaults } from "./site-page-defaults";
import {
  dropExpiredNotices,
  getUnseenNotices,
  SITE_PAGES,
  type PageNotice,
} from "./site-pages";

const notice = (slug: PageNotice["slug"], date: string): PageNotice => ({
  slug,
  title: slug,
  date,
});

test("a dismissed notice stays hidden until the page is announced again", () => {
  const first = notice("livrare", "2026-12-20T10:00:00.000Z");
  assert.deepEqual(getUnseenNotices([first], {}), [first]);
  assert.deepEqual(getUnseenNotices([first], { livrare: first.date }), []);

  const again = notice("livrare", "2026-12-21T10:00:00.000Z");
  assert.deepEqual(getUnseenNotices([again], { livrare: first.date }), [again]);
});

test("dismissing one page does not hide another", () => {
  const other = notice("retururi", "2026-12-20T10:00:00.000Z");
  assert.deepEqual(
    getUnseenNotices([other], { livrare: "2026-12-24T10:00:00.000Z" }),
    [other],
  );
});

test("notices expire after 30 days", () => {
  const recent = notice("livrare", "2026-12-01T00:00:00.000Z");
  const old = notice("retururi", "2026-11-01T00:00:00.000Z");
  assert.deepEqual(
    dropExpiredNotices([recent, old], new Date("2026-12-24T00:00:00.000Z")),
    [recent],
  );
});

test("every page has default text that survives sanitizing", () => {
  const defaults = getSitePageDefaults(SHIPPING);
  for (const { slug } of SITE_PAGES) {
    const html = toRichHtml(defaults[slug]);
    assert.ok(toPlainText(html).length > 20, slug);
    assert.equal(sanitizeRichText(html), html, slug);
  }
});
