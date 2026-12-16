import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

import 'catalog.dart';
import 'copy.dart';
import 'draft.dart';
import 'platform.dart' as platform;
import 'sheet.dart';
import 'storage.dart';

const _ink = Color(0xff181a16);
const _panel = Color(0xff23261f);
const _paper = Color(0xfff8edd5);
const _gold = Color(0xffe6bd77);
const _moss = Color(0xffb7cba0);

class WorkshopApp extends StatefulWidget {
  const WorkshopApp({
    super.key,
    required this.store,
    this.saver = savePortableSheet,
  });
  final DraftStore store;
  final SheetSaver saver;

  @override
  State<WorkshopApp> createState() => _WorkshopAppState();
}

class _WorkshopAppState extends State<WorkshopApp> {
  Draft _draft = Draft();
  var _loading = true, _saveFailed = false, _exporting = false;
  String? _issue;
  Future<void> _writes = Future.value();
  final _scroll = ScrollController();

  String t(String en, String es) => local(_draft.spanish, en, es);

  @override
  void initState() {
    super.initState();
    unawaited(_restore());
  }

  Future<void> _restore() async {
    try {
      final restored = Draft.restore(await widget.store.read());
      platform.setPageLanguage(restored.spanish);
      if (mounted)
        setState(() {
          _draft = restored;
          _loading = false;
        });
    } catch (_) {
      if (mounted)
        setState(() {
          _saveFailed = true;
          _loading = false;
        });
    }
  }

  void _edit(VoidCallback change, {bool scroll = false}) {
    setState(() {
      change();
      _issue = null;
    });
    final snapshot = _draft.serialize();
    _writes = _writes.then((_) async {
      try {
        await widget.store.write(snapshot);
        if (mounted && _saveFailed) setState(() => _saveFailed = false);
      } catch (_) {
        if (mounted && !_saveFailed) setState(() => _saveFailed = true);
      }
    });
    if (scroll && _scroll.hasClients) _scroll.jumpTo(0);
  }

  void _continue() {
    final issue = _draft.issue(_draft.phase);
    if (issue != null) {
      setState(() => _issue = issue);
      return;
    }
    _jump(Phase.values[_draft.phase.index + 1]);
  }

  void _jump(Phase phase) => _edit(() => _draft.phase = phase, scroll: true);

  Future<void> _savePdf(BuildContext context) async {
    if (_exporting || !_draft.complete) return;
    setState(() => _exporting = true);
    final messenger = ScaffoldMessenger.of(context);
    try {
      final bytes = await buildSheetPdf(_draft);
      await widget.saver(bytes, _draft.name);
      if (mounted)
        messenger.showSnackBar(
          SnackBar(content: Text(t('PDF ready.', 'PDF listo.'))),
        );
    } catch (_) {
      if (mounted) {
        messenger.showSnackBar(
          SnackBar(
            content: Text(
              t('Could not export the PDF.', 'No se pudo exportar el PDF.'),
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _exporting = false);
    }
  }

  Future<void> _reset(BuildContext context) async {
    final yes = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(t('Replace this draft?', '¿Sustituir este borrador?')),
        content: Text(
          t(
            'Export it first if you want to keep a copy.',
            'Expórtalo primero si quieres conservar una copia.',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(t('Cancel', 'Cancelar')),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(t('Start over', 'Empezar de nuevo')),
          ),
        ],
      ),
    );
    if (mounted && yes == true) {
      final spanish = _draft.spanish;
      _edit(() => _draft = Draft()..spanish = spanish, scroll: true);
    }
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Character Workshop',
      debugShowCheckedModeBanner: false,
      locale: Locale(_draft.spanish ? 'es' : 'en'),
      supportedLocales: const [Locale('en'), Locale('es')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: _ink,
        colorScheme: const ColorScheme.dark(
          primary: _gold,
          onPrimary: _ink,
          secondary: _moss,
          surface: _panel,
          onSurface: _paper,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: _ink,
          foregroundColor: _paper,
        ),
        inputDecorationTheme: const InputDecorationTheme(
          border: OutlineInputBorder(),
        ),
      ),
      home: Builder(
        builder: (context) {
          final phase = _draft.phase;
          return Scaffold(
            appBar: AppBar(
              title: Text(
                t('Character Workshop', 'Taller de personajes'),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              actions: [
                DropdownButton<String>(
                  key: const ValueKey('language'),
                  value: _draft.spanish ? 'es' : 'en',
                  onChanged: _loading
                      ? null
                      : (code) => _edit(() {
                          _draft.spanish = code == 'es';
                          platform.setPageLanguage(_draft.spanish);
                        }),
                  items: const [
                    DropdownMenuItem(value: 'en', child: Text('English')),
                    DropdownMenuItem(value: 'es', child: Text('Español')),
                  ],
                ),
                const SizedBox(width: 14),
              ],
            ),
            body: _loading
                ? const Center(child: CircularProgressIndicator())
                : SafeArea(
                    child: LayoutBuilder(
                      builder: (context, constraints) {
                        final wide = constraints.maxWidth >= 860;
                        return Center(
                          child: ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 1110),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (wide)
                                  SizedBox(
                                    width: 232,
                                    child: _Outline(
                                      phase: phase,
                                      spanish: _draft.spanish,
                                      onGo: _jump,
                                      accessibleThrough:
                                          _draft.firstUnfinished.index,
                                    ),
                                  ),
                                Expanded(
                                  child: Column(
                                    children: [
                                      Expanded(
                                        child: SingleChildScrollView(
                                          controller: _scroll,
                                          padding: EdgeInsets.fromLTRB(
                                            wide ? 26 : 18,
                                            12,
                                            wide ? 26 : 18,
                                            24,
                                          ),
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.stretch,
                                            children: [
                                              Text(
                                                demonstration(_draft.spanish),
                                                style: const TextStyle(
                                                  color: _moss,
                                                  fontSize: 12,
                                                ),
                                              ),
                                              if (_saveFailed)
                                                Text(
                                                  t(
                                                    'Browser storage is unavailable. Keep a PDF before leaving.',
                                                    'El almacenamiento no está disponible. Conserva un PDF antes de salir.',
                                                  ),
                                                  style: const TextStyle(
                                                    color: _gold,
                                                  ),
                                                ),
                                              const SizedBox(height: 15),
                                              Semantics(
                                                label: t(
                                                  'Step ${phase.index + 1} of ${Phase.values.length}',
                                                  'Paso ${phase.index + 1} de ${Phase.values.length}',
                                                ),
                                                child: LinearProgressIndicator(
                                                  value:
                                                      (phase.index + 1) /
                                                      Phase.values.length,
                                                ),
                                              ),
                                              const SizedBox(height: 14),
                                              Text(
                                                '${(phase.index + 1).toString().padLeft(2, '0')} / 08',
                                                style: const TextStyle(
                                                  color: _gold,
                                                  letterSpacing: 2,
                                                ),
                                              ),
                                              const SizedBox(height: 5),
                                              Semantics(
                                                header: true,
                                                child: Text(
                                                  phaseText(
                                                    phase,
                                                    _draft.spanish,
                                                  ),
                                                  style: TextStyle(
                                                    color: _paper,
                                                    fontSize: wide ? 42 : 31,
                                                    height: 1.12,
                                                    fontWeight: FontWeight.w700,
                                                    letterSpacing: -0.5,
                                                  ),
                                                ),
                                              ),
                                              const SizedBox(height: 8),
                                              Text(
                                                guideText(
                                                  phase,
                                                  _draft.spanish,
                                                ),
                                                style: const TextStyle(
                                                  color: _moss,
                                                ),
                                              ),
                                              const SizedBox(height: 22),
                                              _step(context, phase),
                                              if (_issue != null)
                                                Padding(
                                                  padding:
                                                      const EdgeInsets.only(
                                                        top: 14,
                                                      ),
                                                  child: Semantics(
                                                    liveRegion: true,
                                                    child: Text(
                                                      issueText(
                                                        _issue!,
                                                        _draft.spanish,
                                                      ),
                                                      style: const TextStyle(
                                                        color: _gold,
                                                      ),
                                                    ),
                                                  ),
                                                ),
                                            ],
                                          ),
                                        ),
                                      ),
                                      Material(
                                        color: _panel,
                                        child: Padding(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 14,
                                            vertical: 8,
                                          ),
                                          child: Row(
                                            mainAxisAlignment:
                                                MainAxisAlignment.spaceBetween,
                                            children: [
                                              TextButton.icon(
                                                onPressed: phase.index == 0
                                                    ? null
                                                    : () => _jump(
                                                        Phase.values[phase
                                                                .index -
                                                            1],
                                                      ),
                                                icon: const Icon(
                                                  Icons.arrow_back,
                                                ),
                                                label: Text(t('Back', 'Atrás')),
                                              ),
                                              Flexible(
                                                child: phase == Phase.review
                                                    ? FilledButton.icon(
                                                        key: const ValueKey(
                                                          'pdf',
                                                        ),
                                                        onPressed:
                                                            _exporting ||
                                                                !_draft.complete
                                                            ? null
                                                            : () => _savePdf(
                                                                context,
                                                              ),
                                                        icon: const Icon(
                                                          Icons
                                                              .picture_as_pdf_outlined,
                                                        ),
                                                        label: Text(
                                                          _exporting
                                                              ? t(
                                                                  'Preparing…',
                                                                  'Preparando…',
                                                                )
                                                              : t(
                                                                  'Download PDF',
                                                                  'Descargar PDF',
                                                                ),
                                                        ),
                                                      )
                                                    : FilledButton.icon(
                                                        key: const ValueKey(
                                                          'continue',
                                                        ),
                                                        onPressed: _continue,
                                                        icon: const Icon(
                                                          Icons.arrow_forward,
                                                        ),
                                                        label: Text(
                                                          t(
                                                            'Continue',
                                                            'Continuar',
                                                          ),
                                                        ),
                                                      ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
          );
        },
      ),
    );
  }

  Widget _choices(
    String heading,
    List<Choice> options,
    String? selected,
    ValueChanged<String> onSelect,
  ) => _options(heading, options, {if (selected != null) selected}, onSelect);

  Widget _options(
    String heading,
    List<Choice> options,
    Set<String> selected,
    ValueChanged<String> onSelect,
  ) {
    final es = _draft.spanish;
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            heading,
            style: const TextStyle(
              fontWeight: FontWeight.w700,
              color: _paper,
              fontSize: 18,
            ),
          ),
          const SizedBox(height: 8),
          LayoutBuilder(
            builder: (context, box) {
              final columns = box.maxWidth >= 560 ? 2 : 1;
              final width = (box.maxWidth - (columns - 1) * 10) / columns;
              return Wrap(
                spacing: 10,
                runSpacing: 8,
                children: [
                  for (final option in options)
                    SizedBox(
                      width: width,
                      child: _ChoiceTile(
                        option: option,
                        title: option.label(es),
                        hint: option.hint(es),
                        selected: selected.contains(option.id),
                        onTap: () => _edit(() => onSelect(option.id)),
                      ),
                    ),
                ],
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _field(
    String key,
    String label,
    String value,
    ValueChanged<String> onChange, {
    int lines = 1,
    int limit = 80,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 13),
      child: TextFormField(
        key: ValueKey(key),
        initialValue: value,
        decoration: InputDecoration(labelText: label),
        maxLines: lines,
        maxLength: limit,
        onChanged: (value) => _edit(() => onChange(value)),
      ),
    );
  }

  Widget _step(BuildContext context, Phase phase) {
    final d = _draft;
    return KeyedSubtree(
      key: ValueKey(phase),
      child: switch (phase) {
        Phase.role => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _choices(
              t('Choose a role', 'Elige un rol'),
              roles,
              d.role,
              d.chooseRole,
            ),
            if (d.role != null)
              _choices(
                t('Choose a specialty', 'Elige una especialidad'),
                paths[d.role] ?? [],
                d.path,
                (v) => d.path = v,
              ),
          ],
        ),
        Phase.heritage => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _choices(
              t('Lineage', 'Linaje'),
              ancestries,
              d.ancestry,
              (v) => d.ancestry = v,
            ),
            _choices(
              t('Community', 'Comunidad'),
              communities,
              d.community,
              (v) => d.community = v,
            ),
          ],
        ),
        Phase.traits => Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: [
                for (final score in [-1, 0, 1, 2])
                  Chip(
                    label: Text(
                      '${signed(score)}   ×${scores.where((v) => v == score).length - d.traits.where((v) => v == score).length}',
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            for (var i = 0; i < traitLabels.length; i++)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: DropdownButtonFormField<int>(
                  key: ValueKey('trait-$i-${d.traits[i]}'),
                  initialValue: d.traits[i],
                  decoration: InputDecoration(
                    labelText: traitLabels[i][d.spanish ? 1 : 0],
                  ),
                  onChanged: (v) =>
                      _edit(() => d.traits[i] = v == 99 ? null : v),
                  items: [
                    DropdownMenuItem(
                      value: 99,
                      child: Text(t('Unassign', 'Quitar')),
                    ),
                    for (final n in [-1, 0, 1, 2])
                      DropdownMenuItem(
                        value: n,
                        enabled:
                            d.traits[i] == n ||
                            d.traits.where((v) => v == n).length <
                                scores.where((v) => v == n).length,
                        child: Text(
                          signed(n),
                          key: ValueKey('score-option-$i-$n'),
                        ),
                      ),
                  ],
                ),
              ),
          ],
        ),
        Phase.gear => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _choices(
              t('Primary weapon', 'Arma principal'),
              weapons,
              d.weapon,
              d.chooseWeapon,
            ),
            if (d.weapon == 'reedblade')
              _choices(
                t('Companion item', 'Objeto auxiliar'),
                secondary,
                d.offhand,
                (v) => d.offhand = v,
              ),
            _choices(
              t('Protection', 'Protección'),
              armor,
              d.protection,
              (v) => d.protection = v,
            ),
            _choices(t('Pack', 'Mochila'), kits, d.pack, (v) => d.pack = v),
          ],
        ),
        Phase.identity => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _field('name', t('Name', 'Nombre'), d.name, (v) => d.name = v),
            _field(
              'pronouns',
              t('Pronouns (optional)', 'Pronombres (opcional)'),
              d.pronouns,
              (v) => d.pronouns = v,
            ),
            _field(
              'story',
              t(
                'What brought you here? (optional)',
                '¿Qué te trajo hasta aquí? (opcional)',
              ),
              d.story,
              (v) => d.story = v,
              lines: 4,
              limit: 500,
            ),
            _field(
              'connection',
              t(
                'One person you care about (optional)',
                'Alguien que te importa (opcional)',
              ),
              d.connection,
              (v) => d.connection = v,
              lines: 2,
              limit: 180,
            ),
          ],
        ),
        Phase.experiences => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _field(
              'first-experience',
              t('First experience (+2)', 'Primera experiencia (+2)'),
              d.firstExperience,
              (v) => d.firstExperience = v,
            ),
            _field(
              'second-experience',
              t('Second experience (+2)', 'Segunda experiencia (+2)'),
              d.secondExperience,
              (v) => d.secondExperience = v,
            ),
          ],
        ),
        Phase.abilities => _options(
          t(
            'Selected ${d.abilityIds.length} of 2',
            'Seleccionadas ${d.abilityIds.length} de 2',
          ),
          abilities[d.role] ?? [],
          d.abilityIds,
          d.toggleAbility,
        ),
        Phase.review => _Review(
          draft: d,
          reset: () => unawaited(_reset(context)),
        ),
      },
    );
  }
}

class _Outline extends StatelessWidget {
  const _Outline({
    required this.phase,
    required this.spanish,
    required this.onGo,
    required this.accessibleThrough,
  });
  final Phase phase;
  final bool spanish;
  final int accessibleThrough;
  final ValueChanged<Phase> onGo;

  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.only(top: 12, bottom: 20),
    children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(17, 8, 8, 14),
        child: Text(
          local(spanish, 'CREATION JOURNEY', 'CREACIÓN DEL PERSONAJE'),
          style: const TextStyle(
            color: _gold,
            letterSpacing: 1.35,
            fontSize: 12,
          ),
        ),
      ),
      for (final step in Phase.values)
        ListTile(
          dense: true,
          selected: step == phase,
          enabled: step.index <= accessibleThrough,
          selectedTileColor: _panel,
          leading: Text((step.index + 1).toString().padLeft(2, '0')),
          title: Text(phaseText(step, spanish)),
          onTap: step.index <= accessibleThrough ? () => onGo(step) : null,
        ),
    ],
  );
}

class _ChoiceTile extends StatelessWidget {
  const _ChoiceTile({
    required this.option,
    required this.title,
    required this.hint,
    required this.selected,
    required this.onTap,
  });
  final Choice option;
  final String title, hint;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    selected: selected,
    child: Material(
      color: selected ? const Color(0xff383725) : _panel,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(13),
        side: BorderSide(color: selected ? _gold : const Color(0xff515543)),
      ),
      child: InkWell(
        key: ValueKey(option.id),
        borderRadius: BorderRadius.circular(13),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Row(
            children: [
              ExcludeSemantics(
                child: SizedBox(
                  width: 49,
                  height: 49,
                  child: CustomPaint(painter: _Sigil(option.symbol)),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        color: _paper,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    Text(
                      hint,
                      style: const TextStyle(color: _moss, fontSize: 12),
                    ),
                  ],
                ),
              ),
              if (selected)
                const Padding(
                  padding: EdgeInsets.only(left: 5),
                  child: Icon(Icons.check_circle, color: _gold, size: 19),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// Original decorative illustrations. They do not represent official characters or art.
class _Sigil extends CustomPainter {
  const _Sigil(this.symbol);
  final int symbol;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    canvas.drawRRect(
      RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(9)),
      Paint()..color = const Color(0xff14180f),
    );
    final p = Paint()
      ..color = [
        _moss,
        _gold,
        const Color(0xffa4c4bf),
        const Color(0xffedb392),
      ][symbol % 4]
      ..strokeWidth = 1.4
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;
    canvas.drawCircle(c, size.shortestSide * .39, p);
    final path = Path();
    for (var i = 0; i < (symbol.isEven ? 8 : 10); i++) {
      final angle = i * 2 * math.pi / (symbol.isEven ? 8 : 10) - math.pi / 2;
      final r = i.isEven ? 15.0 : 6.0;
      final pt = c + Offset(math.cos(angle) * r, math.sin(angle) * r);
      if (i == 0) {
        path.moveTo(pt.dx, pt.dy);
      } else {
        path.lineTo(pt.dx, pt.dy);
      }
    }
    canvas.drawPath(path..close(), p);
    canvas.drawCircle(c, 2.6, p);
  }

  @override
  bool shouldRepaint(_Sigil oldDelegate) => oldDelegate.symbol != symbol;
}

class _Review extends StatelessWidget {
  const _Review({required this.draft, required this.reset});
  final Draft draft;
  final VoidCallback reset;
  @override
  Widget build(BuildContext context) {
    final es = draft.spanish;
    String t(String english, String spanish) => local(es, english, spanish);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          decoration: BoxDecoration(
            color: _panel,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: const Color(0xff515543)),
          ),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                draft.name.trim(),
                key: const ValueKey('finished-name'),
                style: const TextStyle(
                  color: _gold,
                  fontSize: 28,
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(
                t('Level 1 demo', 'Demo de nivel 1'),
                style: const TextStyle(color: _moss),
              ),
              for (final section in sheetSections(draft)) ...[
                const Divider(height: 26),
                Text(
                  section.name,
                  style: const TextStyle(
                    color: _gold,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                for (final field in section.fields)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Text('${field.label}: ${field.value}'),
                  ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        TextButton(
          onPressed: reset,
          child: Text(t('Start a new character', 'Crear otro personaje')),
        ),
        TextButton.icon(
          onPressed: platform.openPublisher,
          icon: const Icon(Icons.open_in_new),
          label: Text(
            t(
              'Official blank forms (publisher website)',
              'Fichas oficiales en blanco (web de la editorial)',
            ),
          ),
        ),
      ],
    );
  }
}
