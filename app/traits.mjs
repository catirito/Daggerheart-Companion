import { traits, weapons, secondary } from "./gear.mjs";
import { strike } from "./rules.mjs";
import { btn, sign, h } from "./views.mjs";
const verbs = [
  "Sprint · Leap",
  "Lift · Smash",
  "Hide · Tinker",
  "Perceive · Sense",
  "Charm · Perform",
  "Recall · Analyze",
];
const paths = {
  Agility: "M3 19 13 3 12 11 21 5 10 21 11 13Z M2 7H6M2 11H4",
  Strength:
    "M2 9V15H5V9ZM5 6H8V18H5ZM8 11H16V13H8ZM16 6H19V18H16ZM19 9H22V15H19Z",
  Finesse: "M4 20 17 7M5 15Q4 4 20 3Q20 11 15 15L12 14 12 17 6 18Z",
  Instinct:
    "M2 12Q12 -1 22 12Q12 25 2 12ZM8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12M12 2V4M12 20V22",
  Presence:
    "M3 6Q12 10 21 6Q21 19 12 22Q3 19 3 6ZM6 11 10 12M14 12 18 11M9 16Q12 19 15 16M12 2V5M7 3 9 5M17 3 15 5",
  Knowledge:
    "M2 4Q8 3 12 7Q16 3 22 4V19Q16 18 12 21Q8 18 2 19ZM12 7V21M5 9 9 10M5 13 9 14M15 10 19 9M15 14 19 13",
  undo: "M9 4 3 10 9 16M3 10H15Q21 10 21 16Q21 20 16 20",
  up: "M6 15 12 9 18 15",
  down: "M6 9 12 15 18 9",
  arrow: "M3 12H21M15 6 21 12 15 18",
};
const icon = (n) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[n] +
  '"/></svg>';
const value = (n) =>
  `<span class="modifier ${n === 2 ? "high" : ""}">${sign(n)}</span>`;

export function exchange(values, i, j) {
  const next = [...values];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function effects(stats, p) {
  const { t, spell, w, s, ev, score, major, severe } = stats;
  const result = {};
  if (spell) result.Spellcast = sign(t[spell]);
  for (const [name, trait] of [
    [w, w === strike ? p.strike : weapons[w]?.trait],
    [s, secondary[s]?.trait],
  ]) {
    if (traits.includes(trait)) result["Equipped " + name] = sign(t[trait]);
  }
  if (
    p.sub === "Martial Artist" &&
    [p.stance, p.stance2].includes("Favored") &&
    traits.includes(p.favored)
  )
    result["Favored damage"] = sign(t[p.favored]);
  return {
    ...result,
    Evasion: ev,
    "Armor score": score,
    Thresholds: major + " / " + severe,
  };
}

// Starting modifiers come from the class guide. Spellcast depends on the subclass.
const uses = [
  "sprint and leap across gaps",
  "lift heavy objects and smash barriers",
  "hide and handle delicate tasks",
  "spot danger and sense what’s nearby",
  "charm people and perform for a crowd",
  "recall facts and analyze clues",
];
const classAdvice = {
  Guardian: "A strong Guardian can clear obstacles to reach allies in danger.",
  Warrior: "You can also use Agility for your Attack of Opportunity reaction.",
  Brawler: "A high Instinct helps you read danger in a close fight.",
};

function recommendation(p, base, spell) {
  const priority = base.indexOf(2);
  const reason = spell
    ? h(p.sub) + " uses " + spell + " for Spellcast rolls."
    : classAdvice[p.job] || "";
  const ordered = traits.map((_, i) => i).sort((a, b) => base[b] - base[a]);
  const list = ordered
    .map((i) => `<span>${traits[i]} <b>${sign(base[i])}</b></span>`)
    .join("");
  const changes = traits.flatMap((name, i) =>
    base[i] === p.traits[i] ? [] : [name + " " + sign(p.traits[i])],
  );
  return `<div class="trait-note"><h2>Recommended traits · ${h(p.job)}</h2>
    <div class="trait-base">${list}</div>
    <p>${traits[priority]} +2 helps you ${uses[priority]}. ${reason}</p>
    ${changes.length ? `<div class="trait-changes"><strong>Your changes</strong> ${changes.join(" · ")}</div>` : ""}
  </div>`;
}

export function traitView(d, r, p, ui) {
  const issue = r.issues(p)[4];
  if (issue)
    return (
      '<p class="warn">' +
      h(issue) +
      " Restore the class recommendation to continue.</p>" +
      btn("restore", "Restore suggested traits")
    );
  const { traits: base } = d.classes[p.job];
  const active = ui.trait,
    editing = active != null;
  const stats = r.stats(p);
  const original = base.every((n, i) => p.traits[i] === n);
  const current = effects(stats, p);
  const impacts = (i, j) => {
    const next = exchange(p.traits, i, j);
    const after = r.stats({ ...p, traits: next });
    const changes = effects(after, p);
    for (const index of [i, j]) {
      const name = traits[index];
      if (after.t[name] !== next[index])
        changes[name + " with gear"] = sign(after.t[name]);
    }
    return Object.entries(changes)
      .filter(([k, v]) => v !== current[k])
      .map(([k, v]) => h(k) + " → " + h(v))
      .join(" · ");
  };
  function menu(i) {
    const options = traits
      .map((_, j) => j)
      .filter((j) => p.traits[i] !== p.traits[j])
      .sort((a, b) => p.traits[b] - p.traits[a])
      .map((j) => {
        const impact = impacts(i, j);
        return `<button data-action="take" data-value="${j}">${value(p.traits[j])}<span>${traits[j]} gets ${sign(p.traits[i])}${impact ? "<em>" + impact + "</em>" : ""}</span>${icon("arrow")}</button>`;
      })
      .join("");
    return `<div class="trade" role="group" aria-label="New value for ${traits[i]}"><div class="row"><small>New value for ${traits[i]}</small>${btn("cancelTrait", "Cancel")}</div>${options}</div>`;
  }
  const rows = traits
    .map((name, i) => {
      const n = p.traits[i],
        open = active === i;
      const old = ui.before?.[i];
      const changed = !editing && old != null && old !== n;
      const adjusted =
        stats.t[name] !== n ? " · With gear " + sign(stats.t[name]) : "";
      return `<div class="trait-row"><button data-action="trait" data-value="${i}" aria-expanded="${open}" class="${changed ? "updated" : ""}">${icon(name)}<span class="trait-name">${name}<em>${verbs[i]}${adjusted}</em></span>${changed ? '<span class="was">' + sign(old) + " →</span>" : ""}<span class="chip">${value(n)}${icon(open ? "up" : "down")}</span></button>${open ? menu(i) : ""}</div>`;
    })
    .join("");
  return `<div class="traits"><div class="row"><h2>Change a value</h2><button data-action="undoTrait" ${editing || !ui.history?.length ? "disabled" : ""}>${icon("undo")}Undo</button></div><p>Tap a trait, then pick its new value. Each option shows who gets the old one.</p>${rows}${recommendation(p, base, stats.spell)}${btn("restore", "↺ Restore suggested traits", "", original ? "disabled" : "")}</div>`;
}
