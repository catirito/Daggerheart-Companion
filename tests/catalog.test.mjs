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
