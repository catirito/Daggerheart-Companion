import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("both books supply all level one choices", () => {
  const path = "app/local/data.json";
  assert.ok(fs.existsSync(path), "generate the private catalog first");
  const d = JSON.parse(fs.readFileSync(path));
  for (const [key, n] of Object.entries({
    classes: 13,
    sub: 26,
    ancestry: 24,
    community: 15,
    cards: 30,
  })) {
    assert.equal(Object.keys(d[key]).length, n, key);
    for (const item of Object.values(d[key]))
      assert.ok(item.text && fs.existsSync("app/" + item.img), item.img);
  }
  for (const c of Object.values(d.classes)) {
    assert.equal(c.sub.length, 2);
    for (const s of c.sub) assert.ok(d.sub[s], s);
    for (const domain of c.domains)
      assert.equal(
        Object.values(d.cards).filter((x) => x.domain === domain).length,
        3,
        domain,
      );
  }
});
test("full starting gear and class guides", async () => {
  const d = JSON.parse(fs.readFileSync("app/local/data.json"));
  assert.equal(d.transform && Object.keys(d.transform).length, 6);
  const { weapons, secondary, armor } = await import("../app/gear.mjs");
  assert.equal(Object.keys(weapons).length, 38);
  assert.equal(Object.keys(secondary).length, 13);
  assert.equal(Object.keys(armor).length, 9);
  for (const c of Object.values(d.classes)) {
    assert.equal(c.items.length, 2);
    assert.deepEqual([...c.traits].sort(), [-1, 0, 0, 1, 1, 2]);
    assert.ok(
      weapons[c.gear[0]] &&
        (!c.gear[1] || secondary[c.gear[1]]) &&
        armor[c.gear[2]],
    );
  }
  assert.equal(d.classes.Sorcerer.ev, 10);
  assert.equal(d.classes.Witch.gear[1], "Rune Shield");
});
import { originView } from "../app/views.mjs";
test("all class previews are static with named features and the complete guide text", () => {
  const d = JSON.parse(fs.readFileSync("app/local/data.json"));
  const normalize = (s) =>
    s
      .replace(/<[^>]+>/g, " ")
      .replaceAll("&amp;", "&")
      .replace("Hope feature", "")
      .replace("Roll 1–3 Effect", "Roll Effect 1–3")
      .replace(/[\s•:]/g, "")
      .toLowerCase();
  for (const [job, c] of Object.entries(d.classes)) {
    const html = originView(d, { job }, 0);
    assert.ok(html.includes("<h2>Class abilities</h2>"), job);
    assert.ok(!html.includes("<summary>Class abilities"), job);
    assert.ok((html.match(/<h3>/g) || []).length >= 2, job);
    assert.ok(normalize(html).includes(normalize(c.text)), job);
  }
});
test("26 foundations show one preview at a time with all rules and credits visible", () => {
  const d = JSON.parse(fs.readFileSync("app/local/data.json"));
  const plain = (s) =>
    s
      .replace(/<[^>]+>/g, " ")
      .replaceAll("&amp;", "&")
      .replace(/[\s•:]/g, "");
  let count = 0;
  for (const [job, c] of Object.entries(d.classes)) {
    c.sub.forEach((name) => {
      const sub = d.sub[name];
      const html = originView(d, { job, sub: name }, 1);
      assert.equal((html.match(/data-action="peek"/g) || []).length, 2, job);
      assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1, name);
      assert.equal((html.match(/class="hero"/g) || []).length, 1, name);
      assert.ok(html.includes("<h2>" + name + "</h2>"));
      assert.ok(html.includes('src="' + sub.img + '" alt="' + name + '"'));
      assert.doesNotMatch(html, /<details|<summary/);
      const content = html;
      const rules = sub.text.replace(
        /^.*?Foundation (?:SPELLCAST TRAIT: \w+ )?/,
        "",
      );

      assert.match(content, /<h3>/, name);
      assert.match(content, /<footer>/, name);
      assert.ok(plain(content).includes(plain(rules)), name);
      if (sub.spell) assert.ok(html.includes("Spellcast · " + sub.spell), name);
      count++;
    });
  }
  assert.equal(count, 26);
});
import { transformationView } from "../app/views.mjs";
test("every transformation presents both features and keeps the attribution", () => {
  const d = JSON.parse(fs.readFileSync("app/local/data.json"));
  for (const transform of Object.keys(d.transform)) {
    const html = transformationView(d, { transform }, 11);
    assert.equal(html.match(/<h3>/g)?.length, 2, transform);
    assert.match(html, /<footer>.*Darrington Press 2026<\/footer>/);
  }
});
test("ancestry rail sorts only individual lineages and ends with Mixed Ancestry", () => {
  const d = JSON.parse(fs.readFileSync("app/local/data.json"));
  const names = Object.keys(d.ancestry);
  d.ancestry = Object.fromEntries(Object.entries(d.ancestry).reverse());
  const html = originView(d, { first: "Elf" }, 2);
  assert.deepEqual(
    [...html.matchAll(/data-action="peek" data-value="([^"]+)"/g)].map(
      (m) => m[1],
    ),
    [...names.sort(), "Mixed Ancestry"],
  );
});
