import { steps, transformations } from "./steps.mjs";
import { traits } from "./gear.mjs";
export const first = (p) =>
  p.transform === "Shapeshifter" && p.skin === "Second" ? "" : p.first;
export const second = (p) =>
  p.transform === "Shapeshifter" && p.skin === "First" ? "" : p.second;
const stances = ["Favored", "Invigorating", "Quick", "Reliable"];
// [field, label, possible values]. Free-form choices stay with the player and GM.
export function choices(p) {
  const fields = Array.from({ length: steps.length }, () => []);
  if (p.job === "Warlock")
    fields[0].push(
      ["patron", "Patron’s name"],
      ["sphere", "Sphere of influence agreed with your GM"],
    );
  if (p.job === "Wizard")
    fields[0].push([
      "number",
      "Strange Patterns · choose a number",
      Array.from({ length: 12 }, (_, i) => String(i + 1)),
    ]);
  if (p.sub === "Elemental Origin")
    fields[1].push([
      "element",
      "Element",
      ["Air", "Earth", "Fire", "Lightning", "Water"],
    ]);
  if (p.sub === "Beastbound")
    fields[1].push(
      ["animal", "Animal agreed with your GM"],
      ["pet", "Companion name"],
      ["petA", "Companion Experience 1 (+2)"],
      ["petB", "Companion Experience 2 (+2)"],
      ["attack", "Companion attack · Melee, 1d6 · Evasion 10 · Stress 3"],
      ["petDamage", "Companion damage type", ["Physical", "Magic"]],
    );
  if (p.sub === "Martial Artist") {
    fields[1].push(
      ["stance", "First stance", stances],
      ["stance2", "Second stance", stances.filter((x) => x !== p.stance)],
    );
    if ([p.stance, p.stance2].includes("Favored"))
      fields[1].push(["favored", "Favored trait", traits]);
  }
  if (p.mixed)
    fields[2].push(["lineage", "Lineage identity agreed with your GM"]);
  if (p.transform === "Ghost")
    fields[transformations].push([
      "purpose",
      "Unfinished business agreed with your GM",
    ]);
  if (p.transform === "Shapeshifter")
    fields[transformations].push([
      "skin",
      "Active ancestry feature",
      ["First", "Second"],
    ]);
  if (first(p) === "Clank") {
    fields[2].push(["maker", "Creator and purpose"]);
    fields[7].push([
      "design",
      "Experience aligned with your purpose (+1)",
      ["First", "Second"],
    ]);
  }
  if (second(p) === "Drakona") fields[2].push(["breath", "Breath element"]);
  if (p.community === "Orderborne")
    for (let i = 1; i <= 3; i++)
      fields[3].push(["value" + i, "Saying or value " + i]);
  if (["Wizard", "Bard", "Witch"].includes(p.job))
    fields[5].push([
      "carry",
      p.job === "Witch" ? "Tool of your craft" : "Where you carry your spells",
    ]);
  if (p.gear?.[0] === "Brawler’s Strike")
    fields[5].push(["strike", "Strike trait", traits]);
  return fields;
}
