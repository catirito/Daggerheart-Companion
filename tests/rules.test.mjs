import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { rules } from "../app/rules.mjs";
const d = JSON.parse(fs.readFileSync("app/local/data.json"));
const { issues, stats, clean, reason } = rules(d);
const bard = {
  job: "Bard",
  sub: "Troubadour",
  first: "Elf",
  second: "Elf",
  community: "Loreborne",
  traits: d.classes.Bard.traits,
  gear: d.classes.Bard.gear,
  potion: "Health",
  item: d.classes.Bard.items[0],
  carry: "book",
  exp: ["Sailor", "Baker"],
  cards: ["Book of Ava", "Enrapture"],
  name: "Test",
};
test("Bard levels, gear and illegal choices", () => {
  assert.deepEqual(issues(bard), {});
  const s = stats(bard);
  assert.deepEqual(
    [
      s.ev,
      s.hp,
      s.stress,
      s.hope,
      s.prof,
      s.score,
      s.major,
      s.severe,
      s.damage,
    ],
    [11, 5, 6, 2, 1, 3, 6, 12, "1d8+2"],
  );
  const change = { ...bard, gear: ["Shortbow", "Tower Shield", "Full Plate"] };
  assert.ok(issues(change)[5]);
  assert.equal(stats(change).score, 4);
  assert.ok(reason({ ...bard, job: "Guardian", sub: "Stalwart" }, 0, "Wand"));
  assert.ok(issues({ ...bard, traits: [2, 2, 2, 2, 2, 2] })[4]);
  assert.ok(issues({ ...bard, exp: ["a", " "] })[7]);
  assert.ok(issues({ ...bard, name: " " })[10]);
});
test("Prepared is separate and class changes preserve compatible cards", () => {
  const wizard = {
    ...bard,
    job: "Wizard",
    sub: "School of Knowledge",
    cards: ["Book of Ava", "Book of Tyfar"],
    number: "5",
  };
  assert.ok(issues(wizard)[8]);
  assert.ok(issues({ ...wizard, extra: "Book of Ava" })[8]);
  wizard.extra = "Bolt Beacon";
  assert.equal(issues(wizard)[8], undefined);
  const war = clean({ ...wizard, sub: "School of War" });
  assert.ok(!war.extra);
  assert.deepEqual(war.cards, wizard.cards);
  const changed = clean({ ...bard, job: "Druid" });
  assert.ok(!changed.sub);
  assert.deepEqual(changed.cards, []);
  assert.equal(changed.community, bard.community);
  assert.ok(issues({ ...bard, cards: ["Book of Ava", "Book of Ava"] })[8]);
  assert.ok(issues({ ...bard, cards: [...bard.cards, "Deft Deceiver"] })[8]);
});
test("lineage, transformation and class features change the sheet", () => {
  const mixed = {
    ...bard,
    mixed: true,
    lineage: "Peak",
    first: "Giant",
    second: "Simiah",
  };
  assert.equal(stats(mixed).hp, 6);
  assert.equal(stats(mixed).ev, 12);
  assert.ok(issues({ ...mixed, second: "Giant" })[2]);
  assert.ok(issues({ ...mixed, transform: "Ghost" })[11]);
  assert.equal(
    stats({ ...mixed, transform: "Shapeshifter", skin: "Second" }).hp,
    5,
  );
  assert.ok(issues({ ...bard, job: "Warlock" })[0]);
  assert.ok(issues({ ...bard, job: "Ranger", sub: "Beastbound" })[1]);
  assert.equal(
    stats({
      ...bard,
      job: "Guardian",
      sub: "Stalwart",
      first: "Galapa",
      second: "Galapa",
    }).major,
    8,
  );
  assert.equal(
    stats({
      ...bard,
      job: "Brawler",
      sub: "Juggernaut",
      gear: ["Brawler’s Strike", "", "Brigandine"],
    }).severe,
    16,
  );
  assert.equal(
    stats({
      ...bard,
      job: "Warrior",
      gear: ["Longsword", "Round Shield", "Chainmail"],
    }).score,
    5,
  );
});
import { choices } from "../app/choices.mjs";
test("Every foundation can finish with the guide equipment", () => {
  for (const [job, c] of Object.entries(d.classes))
    for (const sub of c.sub) {
      const p = {
        ...bard,
        job,
        sub,
        traits: c.traits,
        gear: c.gear,
        item: c.items[0],
      };
      const deck = rules(d).eligible(p);
      p.cards = deck.slice(0, 2);
      if (sub === "School of Knowledge") p.extra = deck[2];
      for (let pass = 0; pass < 2; pass++)
        for (const [key, , opts] of choices(p).flat())
          p[key] = opts?.[0] || "Story";
      assert.deepEqual(issues(p), {}, sub);
    }
});
test("Combat Training adds physical damage to both equipped weapons", () => {
  const s = stats({ ...bard, job: "Warrior", sub: "Call of the Brave" });
  assert.equal(s.offDamage, "1d8+1");
});
test("Reach changes both melee weapon ranges. Spirit Weapon adds a Close option", () => {
  const giant = stats({ ...bard, first: "Giant", second: "Giant" });
  assert.equal(giant.range, "Very Close");
  assert.equal(giant.offRange, "Very Close");
  assert.match(
    stats({ ...bard, job: "Seraph", sub: "Divine Wielder" }).range,
    /Close/,
  );
});
import { sections } from "../app/story.mjs";
test("the sheet distinguishes pending decisions from confirmed changes", () => {
  const html = sections(d, rules(d), { job: "Bard" }, false, 0);
  assert.match(html, /Updated/);
  assert.match(html, /Pending/);
});
test("a change between spellcasting classes keeps a compatible magic weapon", () => {
  const p = clean({
    ...bard,
    job: "Wizard",
    gear: ["Wand", "Round Shield", "Leather"],
  });
  assert.equal(p.gear[0], "Wand");
  assert.equal(stats(p).w, "");
  assert.equal(stats({ ...p, sub: "School of Knowledge" }).w, "Wand");
});
import { equipmentRows } from "../app/equipment.mjs";
test("Spirit Weapon only gets Paired or Focused inside their range", () => {
  for (const [off, scope, die] of [
    ["Small Dagger", "Melee", "1d8+3"],
    ["Focus Runes", "Very Close", "1d8+2"],
  ]) {
    const p = {
      ...bard,
      job: "Seraph",
      sub: "Divine Wielder",
      gear: ["Hallowed Axe", off, "Chainmail"],
    };
    const rows = equipmentRows(rules(d), p);
    assert.ok(
      rows.Damage.includes(die + " Magic within " + scope),
      rows.Damage,
    );
    assert.ok(rows.Damage.includes("1d8+1 Magic beyond " + scope), rows.Damage);
  }
});
test("Beastbound requires physical or magic companion damage", () => {
  const p = {
    ...bard,
    job: "Ranger",
    sub: "Beastbound",
    animal: "Fox",
    pet: "Sage",
    petA: "Scout",
    petB: "Tracking",
    attack: "Bite",
  };
  assert.ok(issues(p)[1]);
  for (const petDamage of ["Physical", "Magic"])
    assert.equal(issues({ ...p, petDamage })[1], undefined);
});
test("empty ancestry has the same pending state as every other unvisited step", () => {
  const html = sections(d, rules(d), {}, false);
  assert.ok(!html.includes("Choose your ancestry."));
  assert.ok(!html.includes("<p></p>"));
});
test("the sidebar keeps ancestry features in a disclosure below the selected lineage", () => {
  const html = sections(d, rules(d), bard, false);
  assert.match(html, /Elf<details><summary>Ancestry features<\/summary>/);
  assert.match(html, /Quick Reactions/);
});
test("transformation requirements belong to their own optional step", () => {
  const ghost = { ...bard, transform: "Ghost", agreed: "Ghost" };
  assert.equal(issues(ghost)[2], undefined);
  assert.match(issues(ghost)[11], /Unfinished business/);
  assert.deepEqual(issues({ ...ghost, purpose: "Find my sister" }), {});
  assert.match(issues({ ...ghost, transform: "Werewolf" })[11], /permission/);
  assert.match(
    issues({ ...bard, transform: "Shapeshifter", agreed: "Shapeshifter" })[11],
    /Active ancestry/,
  );
  assert.equal(
    stats({ ...bard, transform: "Demigod", agreed: "Demigod" }).damage,
    "1d8+3",
  );
  assert.equal(stats(bard).damage, "1d8+2");
  const html = sections(d, rules(d), bard, true);
  assert.ok(
    html.indexOf("Ancestry") < html.indexOf("Transformations") &&
      html.indexOf("Transformations") < html.indexOf("Community"),
  );
});
