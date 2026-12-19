import { traitView, exchange } from "./traits.mjs";
import { domainText } from "./rule-text.mjs";
import { story, sections } from "./story.mjs";
import { equipment } from "./equipment.mjs";
import { handsFree } from "./rules.mjs";
import { steps, stepOrder, transformations } from "./steps.mjs";
import { rules } from "./rules.mjs";
import { library, confirmAncestry, transformationFields } from "./storage.mjs";
import {
  h,
  btn,
  badges,
  originView,
  transformationView,
  field,
  sign,
} from "./views.mjs";
import { traits } from "./gear.mjs";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
let ui = { group: 0, filters: {} };
let changed = -1,
  d,
  r,
  lib,
  current,
  notice = "",
  home = false;
const titles = [
  "Choose your class",
  "Choose your subclass",
  "Choose your ancestry",
  "Choose your community",
  "Assign your traits",
  "Starting equipment",
  "Tell your story",
  "Create your experiences",
  "Choose your domain cards",
  "Make connections",
  "Review your character",
  "Transformations",
];
function save() {
  try {
    lib.save(current);
    $("#error").textContent = "";
    return true;
  } catch (e) {
    $("#error").textContent = "Changes not saved. " + e.message;
  }
}
function collection() {
  changed = -1;
  $("[data-action=sheet]").hidden = true;
  home = true;
  const rows = lib.list();
  main.innerHTML =
    '<div class="row"><h1>Your characters</h1>' +
    btn("new", "New character", "", 'class="primary"') +
    "</div><p>Saved on this browser only.</p>" +
    (lib.bad
      ? '<p class="warn">Unreadable saves have been left untouched.</p>'
      : "") +
    rows
      .map((x) =>
        btn(
          "load",
          (x.finished ? "Ready" : "Draft") +
            " · " +
            (x.sheet.name || "Unnamed") +
            " · " +
            (x.sheet.job || "Choose class") +
            " · " +
            (x.finished ? "Open sheet" : steps[x.step]) +
            " · " +
            new Date(x.updated).toLocaleString("en-US"),
          x.id,
          'class="entry"',
        ),
      )
      .join("");
}
function sheet(p) {
  const s = r.stats(p);
  return `<small>Character sheet · Level 1</small><h2>${h(p.name || p.job || "New character")}</h2><p>${[p.job, p.sub, p.mixed ? p.lineage : p.first, p.community].filter(Boolean).map(h).join(" · ")}</p>${p.job ? badges({ Evasion: s.ev, HP: s.hp, Stress: s.stress, Hope: s.hope, Proficiency: 1 }) : "Confirm a class to begin."}${p.traits ? badges(Object.fromEntries(traits.map((t) => [t, sign(s.t[t])]))) : ""}`;
}
function openModal(html) {
  dialog.innerHTML =
    '<div class="row">' + btn("close", "Close ×") + "</div>" + html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function start(i, proposal = current.sheet) {
  ui = { group: 0, filters: {} };
  if (i !== 10 || current.editing) current.finished = false;
  current.step = i;
  const p = (current.draft = structuredClone(proposal));
  if (i === 0) p.job ||= Object.keys(d.classes)[0];
  if (i === 2 && !p.first && !p.mixed)
    p.first = p.second = Object.keys(d.ancestry)[0];
  if (i === 3) p.community ||= Object.keys(d.community)[0];
  if (i === 4 && !p.traits) p.traits = [...d.classes[p.job].traits];
  if (i === 7) p.exp ||= ["", ""];
  if (i === 8) p.cards ||= [];
  if (i === 9) p.links ||= [];
  if (i === 5) {
    if (!p.gear) p.gear = [...d.classes[p.job].gear];
    p.strike ||= "Instinct";
  }
  save();
  render(true);
  scrollTo(0, 0);
}
function render(animate = false) {
  $("[data-action=sheet]").hidden = false;
  home = false;
  const { step: i, sheet: s, draft: p } = current;
  // Older drafts can resume before their first subclass preview.
  if (i === 1 && !d.classes[p.job].sub.includes(p.sub))
    p.sub = d.classes[p.job].sub[0];
  const finished = current.finished && i === 10 && !current.editing;
  const review = i === 10;
  const final = review ? Object.keys(r.issues(p)).length === 0 : false;
  const position = stepOrder.indexOf(i) + 1;
  const transformAction = p.transform
    ? "Confirm transformation →"
    : s.transform
      ? "Confirm removal →"
      : "Skip transformations →";
  if (i === 5) ui.previewOpen = $(".equipment-preview")?.open ?? false;
  const body =
    i === transformations
      ? transformationView(d, p, i)
      : review
        ? (finished ? "" : field("name", "Character name · required", p.name)) +
          sheet(s) +
          sections(d, r, s, true, changed)
        : i < 5
          ? i === 4
            ? traitView(d, r, p, ui)
            : originView(d, p, i)
          : i === 5
            ? equipment(d, r, p, s, ui)
            : story(d, r, p, i, ui);
  main.innerHTML = `<div class="row step">${i ? btn("back", "← Back") : "<small>Level 1</small>"}<progress max="${stepOrder.length}" value="${position}"></progress><small>${position} / ${stepOrder.length} · ${steps[i]}</small></div><div class="layout${animate ? " entering" : ""}"><section><h1>${finished ? h(p.name) : titles[i]}</h1>${body}<div class="actions"><p role="status" id="notice">${h(notice)}</p>${finished ? btn("rename", "Edit name", "", 'class="primary"') : btn("next", i === transformations ? transformAction : review ? "Create Character" : i <= 5 || i === 8 ? "Confirm " + steps[i].toLowerCase() + " →" : "Continue →", "", 'class="primary"' + ((i === 4 && (ui.trait != null || r.issues(p)[4])) || (review && !final) || (i === 8 && r.issues(p)[8]) ? " disabled" : ""))}</div></section><aside>${sheet(s)}${review ? btn("home", "Your characters") : sections(d, r, s, false, changed)}</aside></div>`;
  const active = $(".rail [aria-pressed=true]");
  if (active) {
    let rail = active.parentNode;
    rail.scrollLeft =
      active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
  }
}
function preview(n) {
  const p = current.draft;
  if (current.step === 0) {
    p.job = n;
    if (n === current.sheet.job) p.sub = current.sheet.sub;
    else delete p.sub;
  }
  if (current.step === 1) p.sub = n;
  if (current.step === 2) {
    p.mixed = n === "Mixed Ancestry";
    if (!p.mixed) p.first = p.second = n;
    else p.second = "";
  }
  if (current.step === 3) p.community = n;
  save();
  render(true);
  $(".rail [aria-pressed=true]").focus({ preventScroll: true });
}
function advance() {
  const i = current.step,
    p = current.draft;
  if (i === 4 && ui.trait != null) return;
  const issue = r.issues(p)[i];
  if (issue) {
    $("#notice").textContent = issue;
    return;
  }
  const clean = r.clean(p);
  if (current.sheet.extra && !clean.extra)
    notice = "Prepared no longer applies. Your two base cards are unchanged.";
  if (current.sheet.sub && !clean.sub)
    notice =
      "Class changed. Choose a new subclass. Incompatible abilities, gear and cards no longer apply.";
  changed = i;
  if (
    i === 2 &&
    transformationFields.some((key) => current.sheet[key] !== clean[key])
  ) {
    current.sheet = confirmAncestry(current.sheet, clean);
    return start(transformations, clean);
  }
  current.sheet = clean;
  if (i === 10) {
    if (Object.keys(r.issues(clean)).length) return;
    current.finished = true;
    current.editing = false;
    current.draft = structuredClone(clean);
    if (!save()) {
      current.finished = false;
      current.editing = true;
    }
    render();
    scrollTo(0, 0);
    return;
  }
  const jump = current.reviewReturn;
  current.reviewReturn = false;
  start(
    jump && !(i === 0 && !clean.sub) ? 10 : stepOrder[stepOrder.indexOf(i) + 1],
  );
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action: a, value: v } = button.dataset;
  notice = "";
  if (a === "close") return dialog.close();
  if (a === "home") {
    if (
      !home &&
      $("#error").textContent &&
      !confirm("Your latest changes are not saved. Leave this character?")
    )
      return;
    return collection();
  }
  if (a === "new") {
    current = lib.create();
    return start(0);
  }
  if (a === "load") {
    try {
      current = lib.read(v);
    } catch {
      collection();
      $("#error").textContent =
        "This character is unavailable. Reopen Characters to refresh.";
      return;
    }
    ui = { group: 0, filters: {} };
    render();
    scrollTo(0, 0);
    return;
  }
  if (a === "sheet") {
    if (home) return collection();
    return openModal(
      sheet(current.sheet) + sections(d, r, current.sheet, false, changed),
    );
  }
  const p = current.draft,
    i = current.step;
  if (a === "zoom") {
    const c = d.cards[v];
    return openModal(
      "<h2>" +
        h(v) +
        '</h2><img class="zoom" src="' +
        c.img +
        '" alt="' +
        h(v) +
        '">' +
        domainText(v, c),
    );
  }
  if (a === "rename") {
    current.editing = true;
    return start(10);
  }
  if (a === "edit") {
    current.editing = true;
    current.reviewReturn = true;
    return start(Number(v));
  }
  if (a === "clearTransformation") {
    delete p.transform;
    delete p.agreed;
    delete p.purpose;
    delete p.skin;
  }
  if (a === "filter") ui.domain = v;
  if (a === "remove") p.cards = p.cards.filter((x) => x !== v);
  if (a === "link") p.links.push({ other: "", relation: "" });
  if (a === "unlink") p.links.splice(Number(v), 1);
  if (a === "example") p.exp[Number(v[0])] = v.slice(1);
  if (a === "next") return advance();
  if (a === "back") {
    current.reviewReturn = false;
    return start(stepOrder[stepOrder.indexOf(i) - 1]);
  }
  if (a === "peek") return preview(v);
  if (a === "left" || a === "right") {
    const list = [...document.querySelectorAll(".rail button")];
    const idx = list.findIndex((x) => x.ariaPressed === "true");
    return preview(
      list[(idx + list.length + (a === "left" ? -1 : 1)) % list.length].dataset
        .value,
    );
  }
  if (
    i === 4 &&
    ["trait", "cancelTrait", "take", "undoTrait", "restore"].includes(a)
  ) {
    const index = Number(v);
    const previous = ui.trait;
    ui.history ??= [];
    if (a === "trait" || a === "cancelTrait") {
      ui.trait = a === "trait" && index !== previous ? index : null;
    } else {
      ui.before = null;
      if (a === "undoTrait") {
        if (!ui.history.length) return;
        p.traits = ui.history.pop();
        notice = "Last change undone";
      } else {
        if (!r.issues(p)[4]) ui.history.push(p.traits);
        if (a === "take") {
          ui.before = p.traits;
          p.traits = exchange(p.traits, previous, index);
          notice = "Swapped " + traits[previous] + " and " + traits[index];
        } else {
          p.traits = [...d.classes[p.job].traits];
          notice = "Suggestion restored";
        }
      }
      ui.trait = null;
      save();
    }
    render();
    const row = $(
      '[data-action=trait][data-value="' + (ui.trait ?? previous ?? 0) + '"]',
    );
    row.focus({ preventScroll: true });
    if (ui.trait != null || a === "cancelTrait" || a === "trait")
      row.parentElement.scrollIntoView({ block: "nearest" });
    else $(".traits").firstElementChild.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a === "group") {
    ui.group = Number(v);
    ui.filters = { only: ui.filters.only };
  }
  if (a === "clear") ui.filters = {};
  if (a === "restore" && i === 5) {
    p.gear = [...d.classes[p.job].gear];
    p.strike = "Instinct";
  }
  save();
  render();
});
document.addEventListener("keydown", (event) => {
  if (
    event.target.closest(".subclass-rail, .subclass-rail + .hero") &&
    ["ArrowLeft", "ArrowRight"].includes(event.key)
  ) {
    event.preventDefault();
    $(
      event.key === "ArrowLeft" ? "[data-action=left]" : "[data-action=right]",
    ).click();
  }
  if (event.key === "Escape" && !dialog.open)
    $("[data-action=cancelTrait]")?.click();
});
document.addEventListener("input", (event) => {
  const el = event.target,
    key = el.dataset.key;
  if (el.dataset.filter) {
    ui.filters[el.dataset.filter] =
      el.type === "checkbox" ? el.checked : el.value;
    const pos = el.selectionStart;
    render();
    const fresh = document.querySelector(
      '[data-filter="' + el.dataset.filter + '"]',
    );
    fresh.focus({ preventScroll: true });
    if (pos != null) fresh.setSelectionRange(pos, pos);
    return;
  }
  if (!key) return;
  const p = current.draft;
  if (key === "card") {
    if (el.checked && p.cards.length >= 2) {
      el.checked = false;
      $("#limit").textContent = $("#notice").textContent =
        "Remove one of the two cards before adding a third.";
      return;
    }
    if (el.checked) {
      p.cards.push(el.value);
      if (p.extra === el.value) delete p.extra;
    } else p.cards = p.cards.filter((n) => n !== el.value);
    save();
    render();
    document.querySelectorAll(".gallery input").forEach((x) => {
      if (x.value === el.value) x.focus({ preventScroll: true });
    });
    return;
  }
  if (key === "name") {
    p.name = current.sheet.name = el.value;
    $("[data-action=next]").disabled = !!Object.keys(r.issues(p)).length;
  } else if (/^exp[01]$/.test(key)) p.exp[Number(key.at(-1))] = el.value;
  else if (/^(other|relation)\d+$/.test(key)) {
    const [, k, n] = key.match(/(other|relation)(\d+)/);
    p.links[n][k] = el.value;
  } else if (key === "equipment") {
    p.gear[ui.group] = el.value;
    if (!handsFree(p)) p.gear[1] = "";
  } else p[key] = el.type === "checkbox" && !el.checked ? "" : el.value;
  if (key === "transform") {
    delete p.agreed;
    delete p.purpose;
    delete p.skin;
    notice = "";
  }
  save();
  if (el.tagName === "SELECT" || el.type === "radio") {
    const opened = [...document.querySelectorAll("main details")].map(
      (e) => e.open,
    );
    render();
    document
      .querySelectorAll("main details")
      .forEach((e, i) => (e.open = opened[i]));
    document.querySelectorAll("[data-key]").forEach((x) => {
      if (x.dataset.key === key && x.value === el.value)
        x.focus({ preventScroll: true });
    });
  }
});
try {
  d = await (await fetch("local/data.json")).json();
  r = rules(d);
  lib = library(localStorage, r.issues);
  if (lib.list().length || lib.bad) collection();
  else {
    current = lib.create();
    start(0);
  }
} catch (err) {
  $("#error").textContent =
    "Unable to open local data. Check your browser storage and local catalog. " +
    err.message;
}
