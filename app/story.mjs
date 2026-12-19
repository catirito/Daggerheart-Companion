import { cardFeatures, gearEffect, ruleCopy } from "./rule-text.mjs";
import {
  classAbilities,
  h,
  btn,
  details,
  field,
  extra,
  sign,
} from "./views.mjs";
import { choices, first, second } from "./choices.mjs";
import { equipmentRows, inventory } from "./equipment.mjs";
import { steps, stepOrder } from "./steps.mjs";
import { pools } from "./rules.mjs";
const prompts = (text) =>
  '<ul class="prompts">' +
  text
    .split(/(?<=\?) /)
    .map((q) => "<li>" + h(q) + "</li>")
    .join("") +
  "</ul>";
const area = (key, label, value) =>
  `<label class="field">${label}<textarea data-key="${key}">${h(value)}</textarea></label>`;
function gallery(d, r, p, ui) {
  const domains = d.classes[p.job].domains;
  const options = r.eligible(p);
  const filter = ui.domain || "All";
  const prepared = p.sub === "School of Knowledge";
  return `<p>Choose two distinct cards from one or both domains. Enlarge to read without selecting.</p>
 <div class="tabs">${["All", ...domains].map((n) => btn("filter", n, n, 'aria-pressed="' + (filter === n) + '"')).join("")}</div>
 <div class="pickcount"><strong>${p.cards.length} of 2</strong> ${p.cards.map((n) => btn("remove", n + " ×", n)).join("")}<span role="status" id="limit"></span></div>
 <div class="gallery">${options
   .filter((n) => filter === "All" || d.cards[n].domain === filter)
   .sort((a, b) => d.cards[a].domain.localeCompare(d.cards[b].domain))
   .map(
     (n) =>
       `<article><label><img src="${d.cards[n].img}" alt="${h(n)}"><input type="checkbox" data-key="card" value="${h(n)}" aria-label="${h(n)}" ${p.cards.includes(n) ? "checked" : ""}></label><div class="row"><small>${d.cards[n].domain}</small>${btn("zoom", "Enlarge ↗", n, 'aria-label="Enlarge ' + h(n) + '"')}</div></article>`,
   )
   .join("")}</div>
 ${
   prepared
     ? "<h3>Prepared · Extra card</h3><p>School of Knowledge adds one separate card.</p>" +
       field(
         "extra",
         "Additional level 1 card",
         p.extra,
         options.filter((n) => !p.cards.includes(n)),
       ) +
       (p.extra ? btn("zoom", "Read " + p.extra, p.extra) : "")
     : ""
 }`;
}
export function story(d, r, p, i, ui) {
  const c = d.classes[p.job];
  if (i === 6)
    return (
      "<p>Optional · Answer any of these prompts or tell your own story.</p>" +
      prompts(c.questions[0]) +
      area("background", "Background", p.background) +
      area("description", "Appearance and description", p.description) +
      field("pronouns", "Pronouns", p.pronouns)
    );
  if (i === 7)
    return (
      "<p>Agree on two specific areas of expertise with your GM. Experiences cannot grant spells or special abilities. Pick an example or write your own.</p>" +
      extra(p, i) +
      [0, 1]
        .map(
          (j) =>
            field(
              "exp" + j,
              "Experience " + (j + 1) + " · +" + experience(p, j),
              p.exp[j],
            ) +
            '<div class="examples">' +
            (j
              ? ["Navigator", "Field Medic", "Survivalist", "Blacksmith"]
              : ["Storyteller", "Swashbuckler", "Mapmaker", "Bounty Hunter"]
            )
              .map((x) => btn("example", x, j + x))
              .join("") +
            "</div>",
        )
        .join("")
    );
  if (i === 8) return gallery(d, r, p, ui);
  if (i === 9)
    return (
      "<p>Optional · Ask another player about your relationship.</p>" +
      prompts(c.questions[1]) +
      p.links
        .map(
          (x, j) =>
            field("other" + j, "Other character", x.other) +
            area("relation" + j, "Relationship", x.relation) +
            btn("unlink", "Remove connection", j),
        )
        .join("") +
      btn("link", "+ Add connection")
    );
  return "";
}
const experience = (p, j) =>
  2 + Number(first(p) === "Clank" && p.design === ["First", "Second"][j]);
export function sections(d, r, p, editable, changed = -1) {
  const c = d.classes[p.job],
    sub = d.sub[p.sub],
    com = d.community[p.community],
    s = r.stats(p);
  const ancestry = p.mixed
    ? [p.lineage, p.first, p.second].map(h).join(" · ")
    : h(p.first);
  const list = choices(p);
  const lines = [
    c
      ? h(p.job) +
        " · " +
        c.domains.join(" & ") +
        classAbilities(c.text) +
        (p.job === "Warlock" ? "<p>3 Favor · Patron Die d6</p>" : "")
      : "",
    sub ? h(p.sub) + details("Foundation", cardFeatures(sub.text)) : "",
    !p.first
      ? ""
      : ancestry +
        details(
          "Ancestry features",
          ruleCopy(
            [
              d.ancestry[first(p)]?.features[0],
              d.ancestry[second(p)]?.features[1],
            ]
              .filter(Boolean)
              .join(" "),
          ),
        ),
    com
      ? h(p.community) +
        details(
          "Community ability",
          ruleCopy(com.text.replace(/^COMMUNITY \S+ /, "")),
        )
      : "",
    p.traits
      ? Object.entries(s.t)
          .map(([k, v]) => k + " " + sign(v))
          .join(" · ") +
        (s.spell
          ? "<p>Spellcast · " + s.spell + " " + sign(s.t[s.spell]) + "</p>"
          : "")
      : "",
    p.gear
      ? Object.entries(equipmentRows(r, p))
          .map(
            ([k, v]) =>
              `<div class="row"><span>${k}</span><b>${h(v)}</b></div>`,
          )
          .join("") +
        p.gear
          .map((n, j) =>
            pools[j][n]?.effect
              ? details(n, gearEffect(pools[j][n].effect))
              : "",
          )
          .join("") +
        "<h3>Inventory</h3>" +
        inventory(p).map(h).join(" · ")
      : "",
    [p.pronouns, p.description, p.background]
      .filter(Boolean)
      .map(h)
      .join("<br>"),
    (p.exp || [])
      .map((x, j) => h(x) + " <strong>+" + experience(p, j) + "</strong>")
      .join("<br>"),
    [...(p.cards || []), p.extra]
      .filter(Boolean)
      .map((n) =>
        btn("zoom", n + (n === p.extra ? " · Prepared" : "") + " ↗", n),
      )
      .join(""),
    (p.links || []).map((x) => h(x.other) + " · " + h(x.relation)).join("<br>"),
    null, // Review has no summary row of its own.
    p.transform
      ? h(p.transform) +
        details(
          "Transformation rules",
          cardFeatures(d.transform[p.transform]?.text || ""),
        )
      : "",
  ];
  const issues = r.issues(p);
  return stepOrder
    .filter((i) => i !== 10)
    .map((i) => {
      const line = lines[i];
      return `<article class="summary"><div class="row"><h3>${steps[i]}</h3><small>${issues[i] ? "Pending" : changed === i ? "✓ Updated" : line ? "✓ Done" : "Optional"}</small>${editable ? btn("edit", "Edit", i, 'aria-label="Edit ' + steps[i] + '"') : ""}</div>${line}${list[i].map(([key, title]) => (p[key] ? "<p>" + h(title) + " · " + h(p[key]) + "</p>" : "")).join("")}${issues[i] && (editable || line) ? '<p class="warn">' + h(issues[i]) + "</p>" : ""}</article>`;
    })
    .join("");
}
