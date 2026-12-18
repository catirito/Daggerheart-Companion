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
