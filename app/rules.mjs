import { choices, first, second } from "./choices.mjs";
import { weapons, secondary, armor, traits } from "./gear.mjs";
export const steps = [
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
export const pools = [weapons, secondary, armor];
export const text = (v) => typeof v === "string" && v.trim().length > 0;
const owns = (o, k) => typeof k === "string" && Object.hasOwn(o, k);
const validTraits = (t) =>
  Array.isArray(t) &&
  t.every(Number.isInteger) &&
  [...t].sort().join() === "-1,0,0,1,1,2";
export const strike = "Brawler’s Strike";
export const handsFree = (p) =>
  p.gear?.[0] !== strike &&
  (p.job === "Warrior" || weapons[p.gear?.[0]]?.hands === 1);
export function rules(d) {
  const job = (p) => (owns(d.classes, p.job) ? d.classes[p.job] : null);
  const spell = (p) => (job(p)?.sub.includes(p.sub) ? d.sub[p.sub].spell : "");
  function reason(p, i, name) {
    if (!owns(pools[i], name)) return "Choose an available item.";
    if (i === 1 && !handsFree(p))
      return "No free hand. Change your primary weapon first.";
    if (name === strike && p.job !== "Brawler") return "Requires Brawler.";
    if (pools[i][name].type?.includes("Magic") && !spell(p))
      return "Requires a subclass with a Spellcast trait.";
    return "";
  }
  function stats(p) {
    const c = job(p),
      [w, s, a] = pools.map((_, i) =>
        !reason(p, i, p.gear?.[i]) ? p.gear[i] : "",
      );
    const t = Object.fromEntries(
      traits.map((k, i) => [
        k,
        validTraits(p.traits) ? p.traits[i] : (c?.traits[i] ?? 0),
      ]),
    );
    if (a === "Full Plate") t.Agility--;
    if (["Halberd", "Longbow"].includes(w)) t.Finesse--;
    if (a === "Scale Mail") t.Finesse--;
    const suit = armor[a] || armor.Unarmored;
    const f = first(p),
      l = second(p),
      sub = c?.sub.includes(p.sub) ? p.sub : "";
    const active = [
      ...(Array.isArray(p.cards) ? p.cards : []),
      sub === "School of Knowledge" ? p.extra : null,
    ].filter((k) => eligible(p).includes(k));
    const bare = a === "Unarmored" && active.includes("Bare Bones");
    const threshold =
      1 +
      Number(["Galapa", "Earthkin"].includes(f)) +
      Number(sub === "Stalwart") +
      (s === "Fighting Cloak" ? 2 : 0) +
      (a === "Mage Robes" ? (t[spell(p)] ?? 0) : 0);
    const ev =
      Number(l === "Simiah") +
      Number(active.includes("Untouchable")) * Math.ceil(t.Agility / 2) +
      (c?.ev ?? 0) +
      (w === strike ? 1 : 0) -
      Number(["Warhammer", "Greatsword"].includes(w)) -
      Number(s === "Tower Shield") +
      ({ Gambeson: 1, Chainmail: -1, Banded: -1, "Full Plate": -2 }[a] ?? 0);
    const weapon = weapons[w],
      paired = secondary[s]?.effect.startsWith("Paired");
    const bonus =
      Number(p.transform === "Demigod") +
      Number(p.job === "Warrior" && weapon?.type === "Physical");
    const nearBonus = paired ? 2 : s === "Focus Runes" ? 1 : 0;
    const scope = paired && l !== "Giant" ? "Melee" : "Very Close";
    const baseDamage = roll(weapon, bonus);
    const closeDamage = roll(weapon, bonus + nearBonus);
    const withinScope =
      weapon?.range === "Melee" ||
      (weapon?.range === "Very Close" && scope === "Very Close");
    const split =
      nearBonus && weapon && (!withinScope || sub === "Divine Wielder");
    function roll(item, add) {
      if (!item) return "—";
      if (!add) return item.die;
      const [die, modifier = "0"] = item.die.split("+");
      return isNaN(Number(modifier))
        ? item.die + "+" + add
        : die + "+" + (Number(modifier) + add);
    }
    const damage = withinScope ? closeDamage : baseDamage;
    const offDamage = roll(
      secondary[s],
      Number(p.transform === "Demigod") +
        Number(p.job === "Warrior" && secondary[s]?.type === "Physical"),
    );
    function reach(item) {
      const base =
        item?.range === "Melee" && l === "Giant" ? "Very Close" : item?.range;
      return sub === "Divine Wielder" && ["Melee", "Very Close"].includes(base)
        ? base + " / Close (Spirit Weapon)"
        : base;
    }
    return {
      range: reach(weapon),
      offRange: reach(secondary[s]),
      ev,
      hp:
        (c?.hp ?? 0) + Number(f === "Giant") + Number(sub === "School of War"),
      stress: 6 + Number(f === "Human") + Number(sub === "Vengeance"),
      hope: 2,
      prof: 1,
      score:
        (bare ? 3 + t.Strength : suit.score) +
        Number(f === "Earthkin") +
        ({ "Tower Shield": 2, "Rune Shield": 1, "Round Shield": 1 }[s] || 0),
      major: (bare ? 9 : suit.major) + threshold,
      severe:
        (bare ? 19 : suit.severe) + threshold + (sub === "Juggernaut" ? 3 : 0),
      damage,
      conditionalDamage: split ? { scope, closeDamage, baseDamage } : null,
      offDamage,
      t,
      spell: spell(p),
      w,
      s,
      a,
    };
  }
  const eligible = (p) =>
    Object.keys(d.cards).filter((k) =>
      job(p)?.domains.includes(d.cards[k].domain),
    );
  function clean(input) {
    const p = structuredClone(input),
      c = job(p);
    if (!c?.sub.includes(p.sub)) delete p.sub;
    if (!c?.items.includes(p.item)) delete p.item;
    const options = eligible(p);
    p.cards = (Array.isArray(p.cards) ? p.cards : []).filter((k) =>
      options.includes(k),
    );
    if (
      p.sub !== "School of Knowledge" ||
      !options.includes(p.extra) ||
      p.cards.includes(p.extra)
    )
      delete p.extra;
    // A pending subclass can unlock Spellcast. Keep the choice dormant until confirmation.
    const prospective = !p.sub && c?.sub.find((n) => d.sub[n].spell);
    const loadout = prospective ? { ...p, sub: prospective } : p;
    if (Array.isArray(p.gear))
      for (let i = 0; i < 3; i++)
        if (reason(loadout, i, p.gear[i])) p.gear[i] = "";
    return p;
  }
  function issues(p) {
    const e = {},
      c = job(p);
    if (!c) e[0] = "Choose a class.";
    if (!c?.sub.includes(p.sub))
      e[1] = "Choose a subclass for your current class.";
    if (!owns(d.ancestry, p.first) || !owns(d.ancestry, p.second))
      e[2] = "Choose your ancestry.";
    if (p.mixed ? p.first === p.second : p.first !== p.second)
      e[2] =
        "Use the first feature of one ancestry and the second of another for mixed ancestry.";
    if (
      p.transform &&
      (!owns(d.transform, p.transform) || p.agreed !== p.transform)
    )
      e[2] = "Confirm permission from your GM or remove the transformation.";
    if (!owns(d.community, p.community)) e[3] = "Choose a community.";
    if (!validTraits(p.traits)) e[4] = "Assign the six starting modifiers.";
    const [w, s, a] = Array.isArray(p.gear) ? p.gear : [];
    const invalid =
      reason(p, 0, w) ||
      ((s || weapons[w]?.hands === 1) && reason(p, 1, s)) ||
      reason(p, 2, a);
    if (invalid) e[5] = invalid;
    else if (
      !["Health", "Stamina"].includes(p.potion) ||
      !c?.items.includes(p.item)
    )
      e[5] = "Choose a potion and a class item.";
    if (!Array.isArray(p.exp) || p.exp.length !== 2 || !p.exp.every(text))
      e[7] = "Write two Experiences.";
    const options = eligible(p);
    if (
      !Array.isArray(p.cards) ||
      p.cards.length !== 2 ||
      new Set(p.cards).size !== 2 ||
      !p.cards.every((n) => options.includes(n))
    )
      e[8] = "Choose exactly two different level 1 cards from your domains.";
    else if (
      p.sub === "School of Knowledge"
        ? !options.includes(p.extra) || p.cards.includes(p.extra)
        : p.extra
    )
      e[8] =
        "Prepared requires a separate, different card for School of Knowledge only.";
    if (!text(p.name)) e[10] = "Enter your character’s name.";
    if (p.links?.some((x) => text(x.other) !== text(x.relation)))
      e[9] = "Complete both fields or remove the incomplete connection.";
    choices(p).forEach((list, i) => {
      for (const [k, label, options] of list)
        if (options ? !options.includes(p[k]) : !text(p[k]))
          e[i] ??= "Complete: " + label;
    });
    return e;
  }
  return { stats, issues, reason, spell, clean, eligible };
}
