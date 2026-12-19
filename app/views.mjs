import { icon } from "./icons.mjs";
import { choices } from "./choices.mjs";
import {
  h,
  cardFeatures,
  ruleCopy,
  ancestryIntro,
  communityIntro,
  gearEffect,
  mark,
} from "./rule-text.mjs";
export { h };
export const sign = (x) => (x > 0 ? "+" + x : x);
export const btn = (action, label, value = "", attrs = "") =>
  `<button type="button" data-action="${action}" data-value="${h(value)}" ${attrs}>${h(label)}</button>`;
export const details = (title, body) =>
  `<details><summary>${h(title)}</summary><div>${body}</div></details>`;
export const field = (k, label, v = "", options) =>
  `<label class="field">${h(label)}${options ? `<select data-key="${k}"><option value="">Choose…</option>${options.map((x) => `<option ${v === x ? "selected" : ""}>${h(x)}</option>`).join("")}</select>` : `<input data-key="${k}" value="${h(v)}">`}</label>`;
export const extra = (p, i) =>
  choices(p)
    [i].map(([key, title, options]) => field(key, title, p[key], options))
    .join("");
export const art = (obj, name) =>
  `<div class="art"><img src="${h(obj.img)}" alt="${h(name)}"></div>`;
export const badges = (obj) =>
  `<div class="stats">${Object.entries(obj)
    .map(([k, v]) => `<div><strong>${h(v)}</strong>${h(k)}</div>`)
    .join("")}</div>`;
export const choice = (k, v, current, html, disabled = "") =>
  `<label class="tile"><input type="radio" name="${k}" data-key="${k}" aria-label="${h(v)}" value="${h(v)}" ${current === v ? "checked" : ""} ${disabled ? "disabled" : ""}>${html}${disabled ? '<p class="warn">' + h(disabled) + "</p>" : ""}</label>`;
// The guide places the Hope feature first and uses capitals for feature names.
// Match known headings only, so abbreviations like GM and PC stay in the prose.
const headings = [
  "Marked for Death",
  "Get In & Get Out",
  "Rally",
  "I Am the Weapon",
  "Combo Strike",
  "Beastform",
  "Wildtouch",
  "Unstoppable",
  "Ranger’s Focus",
  "Cloaked",
  "Sneak Attack",
  "Prayer Dice",
  "Arcane Sense",
  "Minor Illusion",
  "Channel Raw Power",
  "Patron’s Pact",
  "Favor",
  "Attack of Opportunity",
  "Combat Training",
  "Hex",
  "Commune",
  "Prestidigitation",
  "Strange Patterns",
];
const featureBoundary = new RegExp(
  "\\b(" + headings.map((x) => x.toUpperCase()).join("|") + ")\\b",
  "g",
);
function effect(text) {
  // Poppler interleaves the first result and the two column headers.
  const chart = text.match(/^(.+) Roll 1–3 Effect (.+) 4–5 (.+) 6 (.+)$/);
  if (chart) {
    const rows = ["1–3", "4–5", "6"]
      .map(
        (roll, i) =>
          '<tr><th scope="row">' +
          roll +
          "</th><td>" +
          mark(chart[i + 2]) +
          "</td></tr>",
      )
      .join("");
    return (
      "<p>" +
      mark(chart[1]) +
      '</p><table class="outcomes"><thead><tr><th scope="col">Roll</th><th scope="col">Effect</th></tr></thead><tbody>' +
      rows +
      "</tbody></table>"
    );
  }
  const tiers = text.split(/ (?=Levels? \d+(?:–\d+)? (?:is|are) Tier )/);
  if (tiers.length > 1)
    return (
      "<p>" +
      mark(tiers[0]) +
      "</p><ul>" +
      tiers
        .slice(1)
        .map((t) => "<li>" + h(t) + "</li>")
        .join("") +
      "</ul>"
    );

  const [lead, ...points] = text.trim().split("•");
  return (
    "<p>" +
    mark(lead) +
    "</p>" +
    (points.length
      ? "<ul>" +
        points.map((x) => "<li>" + mark(x) + "</li>").join("") +
        "</ul>"
      : "")
  );
}
export function classAbilities(text, preview = false) {
  const body = abilityContent(text);
  return preview
    ? `<section class="abilities"><h2>Class abilities</h2><div>${body}</div></section>`
    : `<details class="abilities"><summary>Class abilities</summary><div>${body}</div></details>`;
}

function abilityContent(text) {
  const [hope, ...rest] = text.split("\n");
  const colon = hope.indexOf(":");
  const parts = rest.join(" ").split(featureBoundary);
  if (colon < 0 || parts.length < 3 || parts[0].trim()) return h(text);
  const features = [[hope.slice(0, colon), hope.slice(colon + 1)]];
  for (let i = 1; i < parts.length; i += 2)
    features.push([
      headings.find((title) => title.toUpperCase() === parts[i]),
      parts[i + 1],
    ]);
  return features
    .map(
      ([title, body], index) =>
        "<article><h3>" +
        h(title) +
        "</h3>" +
        (index === 0 ? "<small>Hope feature</small>" : "") +
        effect(body) +
        "</article>",
    )
    .join("");
}

const flavor = {
  Beastbound: "Fight alongside an animal companion",
  "Call of the Brave": "Face danger with courage",
  "Call of the Slayer": "Build up decisive attacks",
  "Divine Wielder": "Command a sacred weapon",
  "Elemental Origin": "Master a chosen element",
  "Executioners Guild": "Strike first from concealment",
  Hedge: "Craft remedies and talismans",
  Juggernaut: "Withstand heavy blows",
  "Martial Artist": "Switch martial stances",
  Moon: "Weave illusions and disguises",
  Nightwalker: "Travel through shadows",
  "Pact of the Endless": "Take on your patron’s mantle",
  "Pact of the Wrathful": "Imbue attacks with your patron’s power",
  "Poisoners Guild": "Use toxic concoctions",
  "Primal Origin": "Shape and modify magic",
  "School of Knowledge": "Prepare an extra domain card",
  "School of War": "Bring magic into battle",
  Stalwart: "Hold the line under pressure",
  Syndicate: "Call on a network of contacts",
  Troubadour: "Play music to bolster allies",
  Vengeance: "Punish those who hurt your allies",
  "Warden of Renewal": "Heal and renew your allies",
  "Warden of the Elements": "Channel elemental forces",
  Wayfinder: "Track prey and find safe paths",
  "Winged Sentinel": "Protect from above",
  Wordsmith: "Win crowds and inspire with words",
};
const hero = (o, n) =>
  `<div class="hero">${art(o, n)}${btn("left", "‹", "", 'aria-label="Previous option"')}${btn("right", "›", "", 'aria-label="Next option"')}</div>`;
function subclassView(d, p) {
  const names = d.classes[p.job].sub;
  const name = names.includes(p.sub) ? p.sub : names[0];
  const card = d.sub[name];
  const buttons = names
    .map(
      (n) =>
        `<button data-action="peek" data-value="${h(n)}" aria-pressed="${n === name}"><span><img src="${h(d.sub[n].img)}" alt=""></span>${h(n)}</button>`,
    )
    .join("");
  const stances =
    name === "Martial Artist"
      ? "<h2>Tier 1 stances</h2>" +
        [
          "Favored · Add a chosen trait to damage.",
          "Invigorating · On a hit, roll a d4 and gain a Focus on 4.",
          "Quick · Spend a Focus or mark Stress to target another creature in range.",
          "Reliable · +1 to attacks.",
        ]
          .map(gearEffect)
          .join("")
      : "";
  return `<div class="rail subclass-rail" role="group" aria-label="Preview subclasses">${buttons}</div>
 ${hero(card, name)}
 <div class="caption"><small>${card.spell ? "Spellcast · " + h(card.spell) : "No Spellcast trait"}</small><h2>${h(name)}</h2><p>${h(flavor[name])}.</p></div>
 <div class="foundations"><h2>Subclass abilities</h2>${cardFeatures(card.text)}${stances}</div>${extra(p, 1)}`;
}
export function originView(d, p, i) {
  if (i === 1) return subclassView(d, p);
  const pool = [d.classes, null, d.ancestry, d.community][i];
  const names = Object.keys(pool).sort();
  if (i === 2) names.push("Mixed Ancestry");
  const n = [p.job, null, p.mixed ? "Mixed Ancestry" : p.first, p.community][i],
    o = pool[n];
  const rail = `<div class="rail${i === 2 ? " portraits" : ""}" role="group" aria-label="Preview options">${names.map((name) => btn("peek", "", name, `title="${name}" aria-label="${name}" aria-pressed="${n === name}"`).replace("</button>", (i === 0 ? icon(name) : pool[name] ? `<img alt="" src="${pool[name].img}">` : "✦") + "</button>")).join("")}</div>`;
  let body = "";
  if (o) {
    body = `${hero(o, n)}<div class="caption"><small>${i === 0 ? o.domains.join(" · ") : i === 2 ? "Ancestry" : "Community"}</small><h2>${h(n)}</h2><p>${h(i === 0 ? o.intro : i === 2 ? ancestryIntro(o) : communityIntro(o))}</p></div>`;
    if (i === 0)
      body +=
        badges({ Evasion: o.ev, "Hit Points": o.hp }) +
        classAbilities(o.text, true);
    else if (i === 2) body += ruleCopy(o.features.join(" "));
    else
      body += details(
        "Community ability",
        ruleCopy(o.text.slice(o.text.indexOf(". ") + 2)),
      );
  } else if (i === 2) {
    body = `<div class="row">${btn("left", "‹", "", 'aria-label="Previous option"')}<h2>Mixed Ancestry</h2>${btn("right", "›", "", 'aria-label="Next option"')}</div><p>Agree with your GM. Choose the first feature from one ancestry and the second from another. Further lineage is narrative only.</p>`;
    for (const [j, key] of ["first", "second"].entries())
      body +=
        field(
          key,
          key === "first" ? "First feature" : "Second feature",
          p[key],
          Object.keys(pool).filter(
            (k) => k !== p[key === "first" ? "second" : "first"],
          ),
        ) + (pool[p[key]] ? ruleCopy(pool[p[key]].features[j]) : "");
  }
  return rail + body + extra(p, i);
}

export function transformationView(d, p, i) {
  const chosen = d.transform[p.transform];
  const options = Object.entries(d.transform)
    .map(([name, card]) =>
      choice(
        "transform",
        name,
        p.transform,
        art(card, name) + "<span>" + h(name) + "</span>",
      ),
    )
    .join("");
  const intro =
    '<p class="optional">Optional · Keep your ancestry. Choose at most one transformation with your GM’s approval, or skip this step.</p>';
  const grid = '<div class="transformations">' + options + "</div>";
  if (!chosen) return intro + grid;
  const rules = cardFeatures(chosen.text);
  return (
    intro +
    grid +
    '<div class="row"><h2>' +
    h(p.transform) +
    "</h2>" +
    btn("clearTransformation", "Remove transformation") +
    '</div><div class="transformation-rules">' +
    rules +
    "</div>" +
    `<label class="check"><input type="checkbox" data-key="agreed" value="${h(p.transform)}" ${p.agreed === p.transform ? "checked" : ""}>My GM approved this transformation</label>` +
    extra(p, i)
  );
}
