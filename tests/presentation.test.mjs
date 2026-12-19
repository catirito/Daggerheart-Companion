import { traitView } from "../app/traits.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { originView } from "../app/views.mjs";
import { sections } from "../app/story.mjs";
import { equipment } from "../app/equipment.mjs";
import { rules } from "../app/rules.mjs";
const d = JSON.parse(fs.readFileSync("app/local/data.json"));
const r = rules(d);
const plain = (s) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&amp;", "&")
    .replace(/[\s•:]/g, "");
const bard = {
  job: "Bard",
  sub: "Troubadour",
  first: "Elf",
  second: "Elf",
  gear: d.classes.Bard.gear,
  community: "Loreborne",
  transform: "Ghost",
  agreed: "Ghost",
};
test("all ancestry choices show both features in full without disclosure", () => {
  for (const [first, v] of Object.entries(d.ancestry)) {
    const html = originView(d, { first, second: first }, 2);
    assert.doesNotMatch(html, /<summary>|ANCESTRY/);
    for (const feature of v.features) {
      assert.ok(html.includes("<h3>" + feature.split(":")[0] + "</h3>"), first);
      assert.ok(plain(html).includes(plain(feature)), first);
    }
    assert.match(html, /<footer>/);
  }
  const html = originView(d, { mixed: true, first: "Elf", second: "Giant" }, 2);
  assert.match(html, /<h3>Quick Reactions<\/h3>/);
  assert.match(html, /<h3>Reach<\/h3>/);
  assert.doesNotMatch(html, /Celestial Trance|Endurance|<summary>/);
});
test("community rules have a heading, body and separate attribution and remain collapsible", () => {
  for (const [community, card] of Object.entries(d.community)) {
    const html = originView(d, { community }, 3);
    assert.match(html, /<summary>Community ability<\/summary>/);
    assert.match(html, /<h3>[^<]+<\/h3>/);
    assert.match(html, /<footer>/);
    assert.ok(
      plain(html).includes(plain(card.text.split(". ").slice(1).join(". "))),
      community,
    );
  }
});
test("sheet and equipment show named effects with costs and do not style user HTML", () => {
  const html = sections(
    d,
    r,
    { ...bard, background: "<b>mark a Stress</b>" },
    true,
  );
  for (const name of [
    "Gifted Performer",
    "Quick Reactions",
    "Unfinished Business",
    "Well-Read",
    "Quick",
    "Paired",
    "Flexible",
  ])
    assert.ok(html.includes("<h3>" + name + "</h3>"), name);
  assert.ok(html.includes("&lt;b&gt;mark a Stress&lt;/b&gt;"));
  const gear = equipment(d, r, bard, {}, { group: 0, filters: {} });
  assert.ok(gear.includes("<strong>Mark a Stress</strong>"));
  assert.ok(gear.includes("<h3>Paired</h3>"));
});
test("all 30 readable domain transcripts retain the original rules and credits", async () => {
  const { domainText } = await import("../app/rule-text.mjs");
  for (const [name, card] of Object.entries(d.cards)) {
    const html = domainText(name, card);
    assert.match(html, /Recall cost/);
    assert.match(html, /<footer>/);
    assert.ok(
      plain(html).includes(
        plain(
          card.text.slice(
            card.text.toLowerCase().indexOf(name.toLowerCase()) + name.length,
          ),
        ),
      ),
      name,
    );
  }
  assert.equal(
    domainText("Book of Ava", d.cards["Book of Ava"]).match(/<h3>/g).length,
    3,
  );
});
test("Commune groups each result with its effect and Sneak Attack lists the tier references", () => {
  const witch = originView(d, { job: "Witch" }, 0);
  assert.equal(witch.match(/<th scope="row">/g)?.length, 3);
  const rogue = originView(d, { job: "Rogue" }, 0);
  assert.equal(rogue.match(/<li>Levels? /g)?.length, 4);
});

test("inline trait choices preview each distinct trade without changing the Bard", () => {
  const p = { ...bard, traits: [0, -1, 1, 0, 2, 1] };
  const view = traitView(d, r, p, { trait: 0 });
  assert.match(view, /Presence gets 0/);
  assert.match(view, /Spellcast → 0/);
  assert.match(view, /Rapier → 0/);
  assert.match(view, /Finesse gets 0/);
  assert.match(view, /Knowledge gets 0/);
  assert.doesNotMatch(view, /Instinct gets 0/);
  assert.deepEqual(p.traits, [0, -1, 1, 0, 2, 1]);
});

test("traits use each class and both subclass choices, including non-casters", () => {
  for (const [job, c] of Object.entries(d.classes)) {
    for (const sub of c.sub) {
      const view = traitView(
        d,
        r,
        { job, sub, traits: c.traits },
        { trait: 0 },
      );
      assert.equal(view.includes("Spellcast"), Boolean(d.sub[sub].spell), sub);
      assert.equal(view.match(/data-action="trait"/g).length, 6);
    }
  }
  const witch = {
    job: "Witch",
    sub: "Hedge",
    traits: [0, -1, 0, 2, 1, 1],
    gear: d.classes.Witch.gear,
  };
  assert.match(traitView(d, r, witch, { trait: 5 }), /Thresholds → 7 \/ 13/);
  const guardian = {
    job: "Guardian",
    sub: "Vengeance",
    traits: [1, 2, -1, 0, 1, 0],
    gear: ["Longbow", "", "Full Plate"],
  };
  const preview = traitView(d, r, guardian, { trait: 0 });
  assert.match(preview, /Agility with gear → \+1/);
  assert.match(preview, /Longbow → \+1/);
  assert.doesNotMatch(preview, /Suggested Battleaxe/);
});

test("a draft with trailing modifiers can be repaired by restoring class values", () => {
  const view = traitView(d, r, { ...bard, traits: [0, -1, 1, 0, 2, 1, 1] }, {});
  assert.doesNotMatch(view, /data-action="restore"[^>]*disabled/);
  assert.match(view, /six starting modifiers/);
});

test("the class guide keeps its base traits separate from edits and never suggests equipment", () => {
  for (const [job, c] of Object.entries(d.classes)) {
    for (const sub of c.sub) {
      const p = { job, sub, traits: c.traits };
      const view = traitView(d, r, p, { trait: 0 });
      const note = plain(view.split('class="trait-note"')[1] || "");
      assert.ok(note.includes(plain("Recommended traits · " + job)), sub);
      [
        "Agility",
        "Strength",
        "Finesse",
        "Instinct",
        "Presence",
        "Knowledge",
      ].forEach((name, i) => {
        const n = c.traits[i];
        assert.ok(
          note.includes(name + (n > 0 ? "+" : "") + n),
          sub + " " + name,
        );
      });
      if (d.sub[sub].spell)
        assert.ok(
          note.includes(
            plain(sub + " uses " + d.sub[sub].spell + " for Spellcast rolls"),
          ),
          sub,
        );
      for (const item of c.gear.filter(Boolean))
        assert.ok(!view.includes(item), sub + " " + item);
    }
  }
  const changed = traitView(
    d,
    r,
    { ...bard, traits: [2, -1, 1, 0, 0, 1] },
    { trait: 0 },
  );
  assert.match(changed, /Equipped Rapier → \+2/);
  const note = plain(changed.split('class="trait-note"')[1]);
  assert.match(note, /Presence\+2/);
  assert.match(note, /YourchangesAgility\+2·Presence0/);
  assert.doesNotMatch(note, /Rapier|Dagger/);
});

test("equipment preview follows inventory and separates proposed effects from removed ones", () => {
  const html = equipment(
    d,
    r,
    { ...bard, gear: ["Shortbow", "", "Leather"] },
    bard,
    { group: 0, filters: {} },
  );
  const preview = html.slice(
    html.indexOf('<details class="equipment-preview"'),
  );
  assert.ok(
    html.indexOf('<details class="equipment-preview"') >
      html.indexOf("Class item"),
  );
  assert.match(
    preview,
    /<summary>.*Equipment preview.*Shortbow.*Leather.*<\/summary>/s,
  );
  assert.match(preview, /Primary weapon.*Secondary weapon.*Defense/s);
  assert.match(preview, /Current.*Proposed/s);
  assert.match(preview, /Removed.*Paired/s);
  assert.doesNotMatch(preview, /Proposed effect[^<]*<[^>]+>Paired/);
  assert.equal((preview.match(/<h3>Paired<\/h3>/g) || []).length, 1);
});

test("equipment defaults to compatible options but can reveal blocked weapons", () => {
  const p = { ...bard, gear: ["Shortbow", "", "Gambeson"] };
  const render = (filters) => equipment(d, r, p, bard, { group: 1, filters });
  assert.match(render({}), /data-filter="only" checked/);
  assert.doesNotMatch(render({}), /value="Small Dagger"/);
  assert.match(render({ only: false }), /value="Small Dagger"[^>]+disabled/);
  assert.match(render({ only: false }), /No free hand/);
});
