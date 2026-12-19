export const h = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (k) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        k
      ],
  );

// Render only catalog text through these helpers. Player notes remain plain text.
export function mark(value) {
  return h(value.trim()).replace(
    /(?:\b(?:once per (?:long |short )?(?:rest|scene|session)|(?:mark|spend|clear|gain) (?:a|\d+|any number of) (?:Hope|Stress|Favor|Focus|Hit Points?)|Spellcast Roll(?: \(\d+\))?|\d*d\d+(?:\+\d+)?s?|temporarily Vulnerable|advantage|disadvantage)\b|[+−]\d+)/gi,
    "<strong>$&</strong>",
  );
}
function option(line) {
  const label = line.match(/^([^:]{1,28}): (.+)$/);
  return (
    "<li>" +
    (label ? "<b>" + h(label[1]) + ":</b> " + mark(label[2]) : mark(line)) +
    "</li>"
  );
}
function paragraph(block) {
  const [lead, ...points] = block.split(" • ");
  const label = lead.match(/^([\p{Lu}][\p{L}’ -]{1,32}): (.+)$/u);
  const heading = label ? "<h3>" + h(label[1]) + "</h3>" : "";
  const body = "<p>" + mark(label ? label[2] : lead) + "</p>";
  if (!points.length) return heading + body;
  // Closing clauses on these cards apply to the entire list.
  const [last, after] = points
    .pop()
    .split(
      / (?=On a failure,|When you encounter creatures|When you take a long rest, clear all unspent tokens)/,
    );
  points.push(last);
  return (
    heading +
    body +
    "<ul>" +
    points.map(option).join("") +
    "</ul>" +
    (after ? "<p>" + mark(after) + "</p>" : "")
  );
}
export function ruleCopy(text) {
  const credit = text.match(
    / ((?:\p{Lu}\p{L}* |\[[^\]]+\] )+DH (?:Core|HF) .+)$/u,
  );
  const rules = credit ? text.slice(0, credit.index) : text;
  const blocks = rules.split(/(?<=\.) (?=[\p{Lu}][\p{L}’ -]{1,32}: )/u);
  return (
    '<div class="rule-copy">' +
    blocks.map(paragraph).join("") +
    (credit ? "<footer>" + h(credit[1]) + "</footer>" : "") +
    "</div>"
  );
}
// The heading and spellcast trait already appear alongside the card.
export const cardFeatures = (text) =>
  ruleCopy(
    text.replace(
      /^(?:.+? Foundation (?:SPELLCAST TRAIT: \w+ )?|TRANSFORMATION \S+ )/,
      "",
    ),
  );
export const ancestryIntro = (card) =>
  card.desc
    .replace(/^\S+ ANCESTRY /, "")
    .replace("ANCESTRY ", "")
    .replace("ANC TRY ", "")
    .replace("byE S ", "by ");
export const communityIntro = (card) =>
  card.text.split(". ")[0].replace(/^COMMUNITY \S+ /, "") + ".";
export function gearEffect(text) {
  const [name, body] = text.split(" · ");
  return body
    ? '<div class="rule-copy gear-effect"><h3>' +
        h(name) +
        "</h3><p>" +
        mark(body) +
        "</p></div>"
    : ruleCopy(text);
}
export function domainText(name, card) {
  const header = card.text.match(
    /^(\d+) (\d+) (ability|spell|grimoire)(?: grimoire)? /i,
  );
  if (!header) return ruleCopy(card.text);
  const rest = card.text.slice(header[0].length);
  if (!rest.toLowerCase().startsWith(name.toLowerCase() + " "))
    return ruleCopy(card.text);
  return (
    "<small>" +
    h(card.domain) +
    " · Level " +
    header[1] +
    " " +
    h(header[3]) +
    " · Recall cost " +
    header[2] +
    "</small>" +
    ruleCopy(rest.slice(name.length + 1))
  );
}
