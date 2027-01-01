// Scans every page for things that must never appear on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url)); // works on Windows too
function listPages(dir = ROOT) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (["node_modules", "docs", ".git", "tests"].includes(n)) return [];
    return statSync(p).isDirectory() ? listPages(p) : n.endsWith(".html") ? [p] : [];
  });
}
const pages = listPages().map((p) => ({ path: p, name: relative(ROOT, p).replaceAll("\\", "/"), html: readFileSync(p, "utf8").replace(/<template[\s\S]*?<\/template>/g, "") })); // the template holds the unfilled page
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
test("Power BI appears only as the tool of the Rockstar report, not as a skill", () => {
  for (const p of pages) for (const m of text(p.html).matchAll(/power bi/gi))
    assert.match(text(p.html).slice(Math.max(0, m.index - 400), m.index), /Rockstar/, p.name);
  assert.ok(!/power bi/i.test(pages.find((p) => p.name === "resume.html").html));
});
test("every picture has alt text", () => {
  for (const p of pages) for (const img of p.html.match(/<img\b[^>]*>/g) ?? []) assert.match(img, /\balt="/, p.name);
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
  assert.match(pages.find((p) => p.name === "index.html").html, /built with AI tools/);
});

test("the 100/100 is always credited to the proposal, not the final paper", () => {
  for (const p of pages) for (const m of text(p.html).matchAll(/100\/100/g)) {
    const near = text(p.html).slice(Math.max(0, m.index - 60), m.index + 60);
    assert.match(near, /proposal/i, p.name);
  }
});
test("every page with a menu lets keyboard users skip it", () => {
  for (const n of ["index.html", "resume.html", "play/missing-laptops.html", "play/rescue-echo.html"]) {
    const { html } = pages.find((p) => p.name === n);
    assert.match(html, /<a class="skip" href="#main">/, n);
    assert.match(html, /<main[^>]* id="main"/, n);
  }
});
test("the snowplow project has the same name everywhere", () => {
  const home = pages.find((p) => p.name === "index.html").html + readFileSync(join(ROOT, "js/home.js"), "utf8");
  assert.match(home, /The \$46,000 Snowplow/);
  assert.doesNotMatch(home, /\bPlow\b/);
});
test("the trailer never plays on its own", () => {
  for (const p of pages) assert.ok(!/<video[^>]*autoplay/i.test(p.html), p.name);
});
test("every video and poster exists, and every video link has its pop-up", () => {
  for (const p of pages) {
    for (const [, f] of p.html.matchAll(/(?:poster|src)="(media\/[^"]+)"/g)) assert.ok(existsSync(join(dirname(p.path), f)), `${p.name} is missing ${f}`);
    for (const [, id] of p.html.matchAll(/data-film="([^"]+)"/g)) assert.ok(p.html.includes(`id="film-${id}"`), `${p.name} has no pop-up for ${id}`);
  }
});
test("the share image exists", () => {
  const home = pages.find((p) => p.name === "index.html").html;
  assert.ok(existsSync(join(ROOT, home.match(/og:image" content="https:\/\/abhinavkarir\.github\.io\/([^"]+)"/)[1])));
});
test("the sitemap lists only pages that exist", () => {
  const map = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
  for (const [, path] of map.matchAll(/github\.io\/([^<]*)</g)) {
    if (path === "ba-quest-academy/") continue;   // its own repository
    assert.ok(existsSync(join(ROOT, path || "index.html")), path);
  }
});
test("Byte and the old arcade look are gone", () => {
  for (const p of pages) assert.ok(!/byte|Bowlby|Silkscreen/i.test(p.html), p.name);
});
test("all six certificates are on the home page and exist", () => {
  const found = new Set([...pages.find((p) => p.name === "index.html").html.matchAll(/files\/certificates\/[\w-]+\.pdf/g)].map((m) => m[0]));
  assert.equal(found.size, 6);
  for (const f of found) assert.ok(existsSync(join(ROOT, f)), f);
});
test("every file the home page script asks for exists", () => {
  for (const [, f] of readFileSync(join(ROOT, "js/home.js"), "utf8").matchAll(/'((?:media|img|files|play)\/[^']+\.\w+)'/g)) assert.ok(existsSync(join(ROOT, f)), f);
});
test("visits are counted only when a site code is set, and the page says so", () => {
  assert.match(readFileSync(join(ROOT, "js/count.js"), "utf8"), /if \(CODE && real\)/);
  assert.match(pages.find((p) => p.name === "index.html").html, /data-count-note hidden/);
});
