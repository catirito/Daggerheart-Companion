import { steps } from "./steps.mjs";
const prefix = "dh.v1.";
const record = (x) => x && typeof x === "object" && !Array.isArray(x);
function valid(p) {
  if (!record(p)) return false;
  return Object.entries(p).every(([k, v]) => {
    if (["__proto__", "constructor", "prototype"].includes(k)) return false;
    if (k === "links")
      return (
        Array.isArray(v) &&
        v.every(
          (l) =>
            record(l) &&
            typeof l.other === "string" &&
            typeof l.relation === "string",
        )
      );
    if (["traits", "gear", "cards", "exp"].includes(k))
      return (
        Array.isArray(v) &&
        v.every((x) => typeof x === (k === "traits" ? "number" : "string"))
      );
    return typeof v === "string" || typeof v === "boolean";
  });
}
export function library(storage, issues) {
  function read(id) {
    const r = JSON.parse(storage.getItem(prefix + id) || "null");
    if (
      !r ||
      r.id !== id ||
      !/^[-a-f0-9]{36}$/.test(id) ||
      !Number.isInteger(r.version) ||
      !Number.isInteger(r.step) ||
      r.step < 0 ||
      r.step >= steps.length ||
      !valid(r.sheet) ||
      !valid(r.draft)
    )
      throw Error("Unreadable record");
    const errors = issues(r.sheet);
    const required = {
      4: "traits",
      5: "gear",
      7: "exp",
      8: "cards",
      9: "links",
    }[r.step];
    if (
      (r.step > 0 && errors[0]) ||
      (required && !Array.isArray(r.draft[required]))
    )
      throw Error("Incomplete record");
    if (Object.keys(errors).length) r.finished = false;
    return r;
  }
  function save(r) {
    const key = prefix + r.id;
    if (r.version && read(r.id).version !== r.version)
      throw Error("Another tab changed this character. Reload to continue.");
    if (Object.keys(issues(r.sheet)).length) r.finished = false;
    const version = r.version + 1,
      updated = Date.now();
    storage.setItem(key, JSON.stringify({ ...r, version, updated }));
    Object.assign(r, { version, updated });
  }
  return {
    save,
    read,
    bad: 0,
    create: () => ({
      id: crypto.randomUUID(),
      version: 0,
      step: 0,
      sheet: {},
      draft: {},
      finished: false,
    }),
    list() {
      const all = [];
      this.bad = 0;
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(prefix))
          try {
            all.push(read(key.slice(prefix.length)));
          } catch {
            this.bad++;
          }
      }
      return all.sort((a, b) => b.updated - a.updated);
    },
  };
}

// Older ancestry drafts may contain an unconfirmed transformation. Keep that
// proposal in the draft until its own confirmation, even when resuming an edit.
export const transformationFields = ["transform", "purpose", "agreed", "skin"];
export function confirmAncestry(sheet, draft) {
  const ancestry = { ...draft };
  for (const key of transformationFields) {
    if (Object.hasOwn(sheet, key)) ancestry[key] = sheet[key];
    else delete ancestry[key];
  }
  return ancestry;
}
