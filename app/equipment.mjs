import { pools, handsFree, strike } from "./rules.mjs";
import { h, btn, details, choice, sign, extra } from "./views.mjs";
import { weapons, secondary } from "./gear.mjs";
const labels = ["Primary", "Secondary", "Armor"];
export function inventory(p) {
  const gear = [
    "Torch",
    "50 ft of rope",
    "Basic supplies",
    "A handful of gold",
  ];
  if (p.community === "Wanderborne") gear.push("Nomadic Pack");
  if (p.potion) gear.push("Minor " + p.potion + " Potion");
  if (p.item) gear.push(p.item);
  if (p.carry && ["Bard", "Wizard", "Witch"].includes(p.job))
    gear.push(p.carry);
  return gear;
}
export function equipmentRows(r, p) {
  const s = r.stats(p),
    w = weapons[s.w],
    off = secondary[s.s];
  const fmt = (t) => (t ? t + " " + sign(s.t[t]) : "—");
  const conditional = s.conditionalDamage;
  const rows = {
    Primary: s.w || "—",
    "Attack trait": fmt(s.w === strike ? p.strike : w?.trait),
    Range: s.range || "—",
    Damage: conditional
      ? conditional.closeDamage +
        " " +
        w.type +
        " within " +
        conditional.scope +
        " · " +
        conditional.baseDamage +
        " " +
        w.type +
        " beyond " +
        conditional.scope
      : w
        ? s.damage + " " + w.type
        : "—",
    Secondary: s.s || "—",
    "Secondary trait": fmt(off?.trait),
    "Secondary range": s.offRange || "—",
    "Secondary damage": off ? s.offDamage + " " + off.type : "—",
    Armor: s.a || "—",
    Evasion: s.ev,
    "Armor score": s.score,
    Major: s.major,
    Severe: s.severe,
  };
  return rows;
}
export function equipment(d, r, p, s, ui) {
  const { group: g, filters: f } = ui;
  const old = equipmentRows(r, s),
    now = equipmentRows(r, p);
  const c = d.classes[p.job],
    suggested = c.gear[g];
  const pool = pools[g],
    names = Object.keys(pool)
      .filter((k) => k !== strike || p.job === "Brawler")
      .sort((a, b) =>
        a === suggested ? -1 : b === suggested ? 1 : a.localeCompare(b),
      );
  const keys =
    g === 2
      ? ["Armor score", "Base major", "Base severe", "Penalty"]
      : ["Trait", "Range", "Hands", "Damage"];
  function props(n) {
    const x = pool[n];
    return g === 2
      ? [x.score, x.major, x.severe, x.penalty ? "Penalty" : "None"].map(String)
      : [n === strike ? p.strike : x.trait, x.range, String(x.hands), x.type];
  }
  const filters = keys
    .map((label, j) => {
      const values = [
        ...new Set(names.flatMap((n) => props(n)[j]?.split(" / ") || [])),
      ];
      return `<label>${label}<select data-filter="${j}"><option value="">All</option>${values.map((v) => `<option ${v === f[j] ? "selected" : ""}>${h(v)}</option>`).join("")}</select></label>`;
    })
    .join("");
  const result = names.filter(
    (n) =>
      n.toLowerCase().includes((f.q || "").trim().toLowerCase()) &&
      (!f.only || !r.reason(p, g, n)) &&
      props(n).every((v, i) => !f[i] || v?.split(" / ").includes(f[i])),
  );
  const cards = result
    .map((n) => {
      const x = pool[n],
        why = r.reason(p, g, n);
      const desc =
        g === 2
          ? "Armor " + x.score + " · Base " + x.major + " / " + x.severe
          : props(n)[0] +
            " · " +
            x.range +
            " · " +
            x.die +
            " " +
            x.type +
            " · " +
            (x.hands
              ? x.hands + " hand" + (x.hands === 1 ? "" : "s")
              : "Unarmed");
      return (
        "<article>" +
        choice(
          "equipment",
          n,
          p.gear[g],
          (suggested === n ? "<small>Recommended</small>" : "") +
            "<h2>" +
            h(n) +
            "</h2>" +
            h(desc),
          why,
        ) +
        (x.effect ? details(x.effect.split(" · ")[0], h(x.effect)) : "") +
        "</article>"
      );
    })
    .join("");
  const compare = `<table><thead><tr><th>Level 1</th><th>Sheet</th><th>Preview</th></tr></thead><tbody>${Object.keys(
    now,
  )
    .map(
      (k) =>
        `<tr><td>${k}</td><td>${h(old[k])}</td><td class="${old[k] !== now[k] ? "change" : ""}">${h(now[k])}</td></tr>`,
    )
    .join("")}</tbody></table>`;
  const effects = p.gear
    .map((n, i) => pools[i][n]?.effect)
    .filter(Boolean)
    .map(h)
    .join("<br>");
  return `<div class="tabs">${labels.map((n, i) => btn("group", n + " · " + (p.gear[i] || "—"), i, 'aria-pressed="' + (i === g) + '"')).join("")}</div>
 <input type="search" aria-label="Search by name" placeholder="Search by name" value="${h(f.q)}" data-filter="q">
 <div class="filters">${filters}</div><div class="row"><label><input type="checkbox" data-filter="only" ${f.only ? "checked" : ""}>Compatible only</label><small>${result.length} of ${names.length}</small>${btn("clear", "Reset filters")}</div>
 ${!handsFree(p) ? '<p class="warn">No secondary weapon while using ' + h(p.gear[0]) + ". Change your primary to free a hand.</p>" : ""}
 ${g === 1 && p.job === "Warrior" && weapons[p.gear[0]]?.hands === 2 ? choice("equipment", "", p.gear[1], "No secondary weapon") : ""}<div class="gear">${cards || "<p>No matching equipment. Clear filters or change your primary.</p>"}</div>
 ${btn("restore", "Restore recommended gear")}<h3>Equipment preview</h3>${compare}<p>${effects}</p>
 <h3>Starting inventory</h3><p>Torch · 50 ft rope · Basic supplies · A handful of gold${p.community === "Wanderborne" ? " · Nomadic Pack" : ""}</p>
 <div class="pair">${["Health", "Stamina"].map((n, i) => choice("potion", n, p.potion, "Minor " + n + " Potion<p>Clear 1d4" + (p.sub === "Hedge" ? "+1" : "") + " " + (i ? "Stress" : "Hit Points") + "</p>")).join("")}</div>
 <h3>Class item</h3><div class="pair">${c.items.map((x) => choice("item", x, p.item, h(x))).join("")}</div><p>Story item · No automatic stat change.</p>${extra(p, 5)}`;
}
