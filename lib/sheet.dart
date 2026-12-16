import 'dart:typed_data';

import 'dart:convert';

import 'catalog.dart';
import 'copy.dart';
import 'draft.dart';
import 'platform.dart' as platform;

typedef SheetSection = ({
  String name,
  List<({String label, String value})> fields,
});
typedef SheetSaver = Future<void> Function(Uint8List bytes, String name);

List<SheetSection> sheetSections(Draft d) {
  final es = d.spanish;
  String t(String en, String spanish) => local(es, en, spanish);
  String option(List<Choice> options, String? id) =>
      findChoice(options, id)?.label(es) ?? '—';
  return [
    (
      name: phaseText(Phase.role, es),
      fields: [
        (label: t('Role', 'Rol'), value: option(roles, d.role)),
        (
          label: t('Specialty', 'Especialidad'),
          value: option(paths[d.role] ?? [], d.path),
        ),
      ],
    ),
    (
      name: phaseText(Phase.heritage, es),
      fields: [
        (label: t('Lineage', 'Linaje'), value: option(ancestries, d.ancestry)),
        (
          label: t('Community', 'Comunidad'),
          value: option(communities, d.community),
        ),
      ],
    ),
    (
      name: phaseText(Phase.traits, es),
      fields: [
        for (var i = 0; i < traitLabels.length; i++)
          (
            label: traitLabels[i][es ? 1 : 0],
            value: d.traits[i] == null ? '—' : signed(d.traits[i]!),
          ),
      ],
    ),
    (
      name: phaseText(Phase.gear, es),
      fields: [
        (label: t('Primary', 'Principal'), value: option(weapons, d.weapon)),
        if (d.weapon != 'windbow')
          (
            label: t('Companion item', 'Objeto auxiliar'),
            value: option(secondary, d.offhand),
          ),
        (
          label: t('Protection', 'Protección'),
          value: option(armor, d.protection),
        ),
        (label: t('Pack', 'Mochila'), value: option(kits, d.pack)),
      ],
    ),
    (
      name: phaseText(Phase.identity, es),
      fields: [
        if (d.pronouns.trim().isNotEmpty)
          (label: t('Pronouns', 'Pronombres'), value: d.pronouns.trim()),
        if (d.story.trim().isNotEmpty)
          (label: t('Background', 'Trasfondo'), value: d.story.trim()),
        if (d.connection.trim().isNotEmpty)
          (label: t('Connection', 'Vínculo'), value: d.connection.trim()),
      ],
    ),
    (
      name: phaseText(Phase.experiences, es),
      fields: [
        (
          label: t('First', 'Primera'),
          value: '${d.firstExperience.trim()} (+2)',
        ),
        (
          label: t('Second', 'Segunda'),
          value: '${d.secondExperience.trim()} (+2)',
        ),
      ],
    ),
    (
      name: phaseText(Phase.abilities, es),
      fields: [
        for (final id in d.abilityIds)
          (
            label: option(abilities[d.role] ?? [], id),
            value: findChoice(abilities[d.role] ?? [], id)?.hint(es) ?? '',
          ),
      ],
    ),
  ]..removeWhere((section) => section.fields.isEmpty);
}

/// Builds an original PDF using core PDF fonts and a simple flowing page layout.
/// Its content is data from the workshop, never the source publisher's form.
Future<Uint8List> buildSheetPdf(Draft d) async {
  if (!d.complete) throw StateError('Cannot export an incomplete draft.');
  const width = 595, height = 842, margin = 44;
  final pages = <StringBuffer>[];
  late StringBuffer page;
  late int y;
  void newPage() {
    page = StringBuffer();
    pages.add(page);
    y = height - margin;
  }

  String pdfString(String text) {
    final out = StringBuffer();
    for (final rune in text.runes) {
      if (rune < 32 || rune == 127) continue;
      if (rune == 40 || rune == 41 || rune == 92) out.writeCharCode(92);
      out.writeCharCode(rune <= 255 ? rune : 63);
    }
    return out.toString();
  }

  void line(String text, int size, {bool bold = false, bool accent = false}) {
    if (y < 68) newPage();
    final color = accent ? '.29 .37 .24' : '.09 .14 .09';
    page.writeln(
      "BT /F${bold ? 2 : 1} $size Tf $color rg 1 0 0 1 $margin $y Tm (${pdfString(text)}) Tj ET",
    );
    y -= size + 6;
  }

  void wrapped(String value, int size, {bool bold = false}) {
    // Conservative Helvetica widths keep long user-entered names and unbroken
    // words within the margins, including a string of entirely wide glyphs.
    double glyphWidth(String char) {
      if (' ilIj1.,:;|!\''.contains(char)) return .35 * size;
      if ('MWmw@%'.contains(char)) return size.toDouble();
      return .78 * size;
    }

    for (final paragraph in value.split('\n')) {
      var pending = paragraph.trim();
      while (pending.isNotEmpty) {
        double advance = 0;
        var end = 0;
        for (; end < pending.length; end++) {
          advance += glyphWidth(pending[end]);
          if (advance > width - 2 * margin) break;
        }
        if (end == pending.length) {
          line(pending, size, bold: bold);
          break;
        }
        final space = pending.lastIndexOf(' ', end);
        final cut = space > 0 ? space : end;
        line(pending.substring(0, cut), size, bold: bold);
        pending = pending.substring(cut).trimLeft();
      }
    }
  }

  final es = d.spanish;
  newPage();
  line(
    local(es, 'CHARACTER WORKSHOP', 'TALLER DE PERSONAJES'),
    12,
    bold: true,
    accent: true,
  );
  y -= 14;
  wrapped(d.name.trim(), 28, bold: true);
  line(
    local(
      es,
      'Level 1 demo / Character sheet',
      'Demo de nivel 1 / Ficha de personaje',
    ),
    11,
  );
  y -= 11;
  for (final section in sheetSections(d)) {
    if (y < 103) newPage();
    line(section.name, 14, bold: true, accent: true);
    for (final f in section.fields) {
      wrapped('${f.label}: ${f.value}', 11);
    }
    y -= 12;
  }

  // Catalog, page tree and standard fonts precede alternating page/content objects.
  final objects = <String>[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count ${pages.length} /Kids [${List.generate(pages.length, (i) => '${5 + i * 2} 0 R').join(' ')}] >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  ];
  for (var i = 0; i < pages.length; i++) {
    final footer =
        "BT /F1 9 Tf .29 .37 .24 rg 1 0 0 1 $margin 34 Tm (${pdfString(demonstration(es).replaceAll('•', '/'))}   /   ${i + 1}) Tj ET\n";
    final stream = pages[i].toString() + footer;
    objects.add(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 $width $height] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>',
    );
    objects.add(
      '<< /Length ${latin1.encode(stream).length} >>\nstream\n${stream}endstream',
    );
  }
  final output = BytesBuilder();
  void append(String s) => output.add(latin1.encode(s));
  append('%PDF-1.4\n%âãÏÓ\n');
  final offsets = <int>[];
  for (var i = 0; i < objects.length; i++) {
    offsets.add(output.length);
    append('${i + 1} 0 obj\n${objects[i]}\nendobj\n');
  }
  final xref = output.length;
  append('xref\n0 ${objects.length + 1}\n0000000000 65535 f \n');
  for (final offset in offsets) {
    append('${offset.toString().padLeft(10, '0')} 00000 n \n');
  }
  append(
    'trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n$xref\n%%EOF\n',
  );
  return output.takeBytes();
}

Future<void> savePortableSheet(Uint8List bytes, String name) async {
  final stem = name
      .toLowerCase()
      .replaceAll(RegExp('[^a-z0-9]+'), '-')
      .replaceAll(RegExp(r'^-+|-+$'), '');
  platform.downloadPdf(bytes, stem.isNotEmpty ? stem : 'character');
}
