import { icon } from "./icons.mjs";
import { choices } from "./choices.mjs";
import { traits } from "./gear.mjs";
export const h = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (k) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );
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
const flavor = [
  "Play music to bolster allies",
  "Win crowds and inspire with words",
  "Channel elemental forces",
  "Heal and renew your allies",
  "Hold the line under pressure",
  "Punish those who hurt your allies",
  "Fight alongside an animal companion",
  "Track prey and find safe paths",
  "Travel through shadows",
  "Call on a network of contacts",
  "Command a sacred weapon",
  "Protect from above",
  "Master a chosen element",
  "Shape and modify magic",
  "Face danger with courage",
  "Build up decisive attacks",
  "Prepare an extra domain card",
  "Bring magic into battle",
  "Strike first from concealment",
  "Use toxic concoctions",
  "Withstand heavy blows",
  "Switch martial stances",
  "Take on your patron’s mantle",
  "Imbue attacks with your patron’s power",
  "Craft remedies and talismans",
  "Weave illusions and disguises",
];
export function originView(d, p, i, swap) {
  const c = d.classes[p.job];
  if (i === 1)
    return (
      '<div class="pair">' +
      (c?.sub || [])
        .map((n) => {
          const s = d.sub[n],
            index = Number(s.img.match(/(\d+)-(\d+)/)[1]),
            pos = Number(s.img.at(-5));
          const id =
            index >= 389
              ? (index - 389) * 9 + pos
              : 17 + (index - 200) * 3 + pos / 3;
          return `<article>${choice("sub", n, p.sub, art(s, n) + "<h2>" + h(n) + "</h2><p>" + flavor[id] + ".</p><small>" + (s.spell ? "Spellcast · " + s.spell : "No Spellcast trait") + "</small>")}${details("Abilities", h(s.text))}</article>`;
        })
        .join("") +
      "</div>" +
      (p.sub === "Martial Artist"
        ? details(
            "Tier 1 stances",
            "Favored · Add a chosen trait to damage. Invigorating · On a hit, roll a d4 and gain a Focus on 4. Quick · Spend a Focus or mark Stress to target another creature in range. Reliable · +1 to attacks.",
          )
        : "") +
      extra(p, i)
    );
  if (i === 4)
    return (
      '<p>Choose two traits to swap their modifiers.</p><div class="traitgrid">' +
      traits
        .map(
          (t, j) =>
            `<button data-action="swap" data-swap="${j}" data-value="${j}" aria-pressed="${swap === j}"><strong>${sign(p.traits[j])}</strong>${t}</button>`,
        )
        .join("") +
      "</div>" +
      btn("restore", "Restore suggested traits")
    );
  const pool = [d.classes, null, d.ancestry, d.community][i];
  const names = Object.keys(pool);
  if (i === 2) names.push("Mixed Ancestry");
  names.sort();
  const n = [p.job, null, p.mixed ? "Mixed Ancestry" : p.first, p.community][i],
    o = pool[n];
  const rail = `<div class="rail" role="group" aria-label="Preview options">${names.map((name) => btn("peek", "", name, `title="${name}" aria-label="${name}" aria-pressed="${n === name}"`).replace("</button>", (i === 0 ? icon(name) : pool[name] ? `<img alt="" src="${pool[name].img}">` : "✦") + "</button>")).join("")}</div>`;
  let body = "";
  if (o) {
    body = `<div class="hero">${art(o, n)}${btn("left", "‹", "", 'aria-label="Previous option"')}${btn("right", "›", "", 'aria-label="Next option"')}</div><div class="caption"><small>${i === 0 ? o.domains.join(" · ") : "Level 1"}</small><h2>${h(n)}</h2><p>${h(i === 0 ? o.intro : i === 2 ? o.desc : o.text.split(". ")[0] + ".")}</p></div>`;
    if (i === 0)
      body +=
        badges({ Evasion: o.ev, "Hit Points": o.hp }) +
        details("Class abilities", h(o.text));
    else
      body += details(
        i === 2 ? "Ancestry features" : "Community ability",
        h(o.text),
      );
  } else if (i === 2) {
    body = `<div class="row">${btn("left", "‹")}<h2>Mixed Ancestry</h2>${btn("right", "›")}</div><p>Agree with your GM. Choose the first feature from one ancestry and the second from another. Further lineage is narrative only.</p>`;
    for (const [j, key] of ["first", "second"].entries())
      body +=
        field(
          key,
          key === "first" ? "First feature" : "Second feature",
          p[key],
          Object.keys(pool).filter(
            (k) => k !== p[key === "first" ? "second" : "first"],
          ),
        ) +
        "<p>" +
        h(pool[p[key]]?.features[j]) +
        "</p>";
  }
  if (i === 2) {
    body += field(
      "transform",
      "Optional transformation · GM approval required",
      p.transform,
      Object.keys(d.transform),
    );
    if (d.transform[p.transform])
      body +=
        details("Transformation rules", h(d.transform[p.transform].text)) +
        `<label class="check"><input type="checkbox" data-key="agreed" value="${p.transform}" ${p.agreed === p.transform ? "checked" : ""}>My GM approved this transformation</label>`;
  }

  return rail + body + extra(p, i);
}
