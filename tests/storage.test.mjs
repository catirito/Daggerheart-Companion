import test from "node:test";
import assert from "node:assert/strict";
import { library } from "../app/storage.mjs";
test("separate local records, conflict protection and invalid drafts", () => {
  const db = new Map(),
    storage = {
      getItem: (k) => db.get(k),
      setItem: (k, v) => db.set(k, v),
      key: (i) => [...db.keys()][i],
      get length() {
        return db.size;
      },
    };
  const lib = library(storage, (p) => (p.name ? {} : { 10: "missing" }));
  const a = lib.create(),
    b = lib.create();
  a.step = 3;
  a.draft.job = "Bard";
  lib.save(a);
  b.sheet.name = "Leaf";
  b.finished = true;
  lib.save(b);
  assert.equal(lib.list().length, 2);
  const copy = lib.read(a.id);
  assert.equal(copy.draft.job, "Bard");
  assert.equal(copy.step, 3);
  lib.save(a);
  assert.throws(() => lib.save(copy));
  b.sheet.name = "";
  lib.save(b);
  assert.equal(lib.read(b.id).finished, false);
  db.set([...db.keys()][0], "{");
  assert.equal(lib.list().length, 1);
  assert.equal(lib.bad, 1);
  storage.setItem = () => {
    throw Error("quota");
  };
  assert.throws(() => lib.save(b));
});
test("a late step without its required fields cannot break the collection", () => {
  const lib = library({ getItem: () => JSON.stringify(raw) }, () => ({
    0: "Choose a class.",
  }));
  const raw = { ...lib.create(), step: 7, version: 2 };
  assert.throws(() => lib.read(raw.id));
});
test("old step IDs and transformation drafts resume without rewriting previous records", async () => {
  const { steps, stepOrder } = await import("../app/steps.mjs");
  const old = [
    "Class",
    "Subclass",
    "Ancestry",
    "Community",
    "Traits",
    "Equipment",
    "Background",
    "Experiences",
    "Domain cards",
    "Connections",
    "Review",
  ];
  const lib = library({ getItem: () => JSON.stringify(raw) }, () => ({}));
  const data = {
    job: "Bard",
    traits: [],
    gear: [],
    exp: [],
    cards: [],
    links: [],
    transform: "Ghost",
    purpose: "Find my sister",
  };
  const raw = {
    ...lib.create(),
    version: 1,
    draft: data,
    sheet: { job: "Bard" },
  };
  for (const [step, label] of [...old, "Transformations"].entries()) {
    raw.step = step;
    const resumed = lib.read(raw.id);
    assert.equal(steps[resumed.step], label);
    assert.deepEqual(resumed.draft, data);
  }
  assert.deepEqual(
    stepOrder.map((i) => steps[i]),
    [...old.slice(0, 3), "Transformations", ...old.slice(3)],
  );
});
test("a legacy ancestry draft does not apply its pending transformation early", async () => {
  const { confirmAncestry } = await import("../app/storage.mjs");
  const draft = {
    first: "Elf",
    second: "Elf",
    transform: "Ghost",
    purpose: "Explore",
  };
  const confirmed = confirmAncestry({}, draft);
  assert.deepEqual(confirmed, { first: "Elf", second: "Elf" });
  assert.equal(draft.purpose, "Explore");
});
