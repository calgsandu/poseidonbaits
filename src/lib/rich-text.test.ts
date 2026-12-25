import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeRichText } from "./rich-text-sanitize";
import { blogToRichHtml, toPlainText, toRichHtml } from "./rich-text";

test("old plain-text descriptions keep every line, blank ones included", () => {
  assert.equal(
    toRichHtml("Beneficii:\r\n- Aromă <tare> & dulce\n\nFinal"),
    "<p>Beneficii:</p><p>- Aromă &lt;tare&gt; &amp; dulce</p><p></p><p>Final</p>",
  );
});

test("editor HTML passes through unchanged", () => {
  const html = "<p>Unu <strong>doi</strong></p><ul><li><p>trei</p></li></ul>";
  assert.equal(toRichHtml(html), html);
  assert.equal(sanitizeRichText(html), html);
});

test("empty values produce no markup", () => {
  assert.equal(toRichHtml(""), "");
  assert.equal(toRichHtml(null), "");
});

test("scripts, handlers and unknown tags are stripped", () => {
  assert.equal(
    sanitizeRichText(
      '<p onclick="x()">Bun<script>alert(1)</script><img src=x onerror=alert(1)></p><h2 style="color:red">T</h2>',
    ),
    "<p>Bun</p><h2>T</h2>",
  );
});

test("plain text for SEO has no tags, no glued words, no entities", () => {
  assert.equal(
    toPlainText("<h2>Beneficii</h2><p>Miere &amp; <strong>usturoi</strong>, 5 &lt; 6&nbsp;kg</p>"),
    "Beneficii Miere & usturoi, 5 < 6 kg",
  );
  assert.equal(toPlainText("Text simplu & vechi"), "Text simplu & vechi");
  assert.equal(toPlainText("<p>scris &amp;lt; literal</p>"), "scris &lt; literal");
});

test("old blog posts keep their headings, bold text and lists", () => {
  assert.equal(
    blogToRichHtml(
      "Intro <x>\r\n\r\n**Detalii:**\n- **Când:** iunie\n- Lac\n\n1. unu\n2. doi\n\n**Vara** e cald",
    ),
    "<p>Intro &lt;x&gt;</p><h2>Detalii:</h2>" +
      "<ul><li><p><strong>Când:</strong> iunie</p></li><li><p>Lac</p></li></ul><p></p>" +
      "<ol><li><p>unu</p></li><li><p>doi</p></li></ol><p></p>" +
      "<p><strong>Vara</strong> e cald</p>",
  );
});

test("blog posts written in the editor pass through unchanged", () => {
  const html = "<p>Scor **nu** e titlu</p><p></p><p>- 2</p>";
  assert.equal(blogToRichHtml(html), html);
  assert.equal(blogToRichHtml(""), "");
});
