// Scans every page for things that must never appear on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
function listPages(dir = ROOT) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (["node_modules", "docs", ".git", "tests"].includes(n)) return [];
    return statSync(p).isDirectory() ? listPages(p) : n.endsWith(".html") ? [p] : [];
  });
}
const pages = listPages().map((p) => ({ path: p, name: relative(ROOT, p), html: readFileSync(p, "utf8") }));
const text = (h) => h.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<[^>]+>/g, " ");

test("no page shows a phone number", () => {
  for (const p of pages) assert.doesNotMatch(text(p.html), /\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}/, p.name);
});
test("no page shows the home address", () => {
  for (const p of pages) {
    assert.ok(!/cassis/i.test(p.html), p.name);
    assert.doesNotMatch(text(p.html), /\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/, p.name);
  }
});
test("no page names a teammate", (t) => {
  const f = join(ROOT, "tests/private-words.txt");
  if (!existsSync(f)) return t.skip("no private word list on this computer");
  const words = readFileSync(f, "utf8").split("\n").map((w) => w.trim().toLowerCase()).filter(Boolean);
  for (const p of pages) for (const w of words) assert.ok(!p.html.toLowerCase().includes(w), `${p.name} mentions a private word`);
});
test("Power BI appears only as the tool of the Rockstar dashboard, not as a resume skill", () => {
  for (const p of pages) {
    if (p.name === "index.html") {
      const hits = p.html.match(/power bi/gi) ?? [];
      assert.equal(hits.length, 1, "index.html should name Power BI once, on the Rockstar dashboard");
      assert.match(p.html, /id="rockstar"[\s\S]*?Power BI\./);
    } else assert.ok(!/power bi/i.test(p.html), p.name);
  }
});
test("every picture has alt text", () => {
  for (const p of pages) for (const img of p.html.match(/<img\b[^>]*>/g) ?? []) assert.match(img, /\balt="[^"]+"/, p.name);
});
test("every internal link works", () => {
  for (const p of pages) {
    for (const [, href] of p.html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:)/.test(href) || href === "#") continue;
      const [file, id] = href.split("#");
      const target = file ? join(dirname(p.path), file) : p.path;
      assert.ok(existsSync(target), `${p.name} links to missing ${href}`);
      if (id && target.endsWith(".html")) assert.match(readFileSync(target, "utf8"), new RegExp(`id="${id}"`), `${p.name} links to missing #${id}`);
    }
  }
});
test("the site credits AI help", () => {
  assert.match(pages.find((p) => p.name === "index.html").html, /AI tools helped/);
});

test("the 100/100 is always credited to the proposal, not the final paper", () => {
  for (const p of pages) for (const m of text(p.html).matchAll(/100\/100/g)) {
    const near = text(p.html).slice(Math.max(0, m.index - 60), m.index + 60);
    assert.match(near, /proposal/i, p.name);
  }
});
test("the trailer never plays on its own", () => {
  for (const p of pages) assert.ok(!/<video[^>]*autoplay/i.test(p.html), p.name);
});
