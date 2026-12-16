import 'dart:convert';
import 'dart:typed_data';

import 'package:daggerheart_companion/draft.dart';
import 'package:daggerheart_companion/sheet.dart';
import 'package:daggerheart_companion/storage.dart';
import 'package:daggerheart_companion/workshop.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';

class _MemoryStore implements DraftStore {
  String? value;
  @override
  Future<String?> read() async => value;
  @override
  Future<void> write(String payload) async => value = payload;
}

Draft _completeDraft() => Draft()
  ..chooseRole('pathfinder')
  ..path = 'farshore'
  ..ancestry = 'riverkin'
  ..community = 'orchard'
  ..traits.setAll(0, [2, 1, 1, 0, 0, -1])
  ..chooseWeapon('windbow')
  ..protection = 'felt'
  ..pack = 'journey'
  ..name = 'Ágata'
  ..firstExperience = 'Río de invierno'
  ..secondExperience = 'Cartas de navegación'
  ..toggleAbility('trailmark')
  ..toggleAbility('scentofrain')
  ..spanish = true
  ..phase = Phase.review;

void main() {
  test('changing a role removes incompatible specialty and abilities', () {
    final d = _completeDraft();
    d.chooseRole('lorekeeper');
    expect(d.path, isNull);
    expect(d.abilityIds, isEmpty);
    expect(d.issue(Phase.role), 'role');
  });

  test('two-handed equipment removes old companion item', () {
    final d = _completeDraft()
      ..chooseWeapon('reedblade')
      ..offhand = 'buckler';
    d.chooseWeapon('windbow');
    expect(d.offhand, isNull);
    expect(d.issue(Phase.gear), isNull);
  });

  test('restore accepts current schema, clamps invalid gates and ignores corrupt payload', () {
    final fromSaved = Draft.restore(_completeDraft().serialize());
    expect(fromSaved.phase, Phase.review);
    expect(fromSaved.name, 'Ágata');
    expect(fromSaved.spanish, isTrue);
    expect(fromSaved.complete, isTrue);
    expect(Draft.restore('{broken').phase, Phase.role);
    expect(Draft.restore('{"version":1,"phase":"review"}').phase, Phase.role);
  });

  test(
    'browser sheet labels and PDF bytes represent the same complete draft',
    () async {
      final d = _completeDraft();
      expect(sheetSections(d).first.fields.first.value, 'Guía de sendas');
      final bytes = await buildSheetPdf(d);
      expect(ascii.decode(bytes.take(5).toList()), '%PDF-');
      expect(bytes.length, greaterThan(1500));
      await expectLater(buildSheetPdf(Draft()), throwsStateError);
    },
  );

  testWidgets(
    'phone: rejects missing choices, advances, and restores after remount',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final store = _MemoryStore();
      await tester.pumpWidget(WorkshopApp(store: store));
      await tester.pumpAndSettle();
      expect(find.text('Role & specialty'), findsOneWidget);
      final proceed = find.byKey(const ValueKey('continue'));
      await tester.tap(proceed);
      await tester.pumpAndSettle();
      expect(
        find.text('Choose a role and specialty to continue.'),
        findsOneWidget,
      );

      Future<void> select(String id) async {
        final match = find.byKey(ValueKey(id));
        await tester.ensureVisible(match);
        await tester.tap(match);
        await tester.pumpAndSettle();
      }

      await select('pathfinder');
      await select('farshore');
      await tester.tap(proceed);
      await tester.pumpAndSettle();
      expect(find.text('Heritage'), findsOneWidget);
      await tester.pumpWidget(const SizedBox());
      await tester.pumpWidget(WorkshopApp(store: store));
      await tester.pumpAndSettle();
      expect(find.text('Heritage'), findsOneWidget);
      expect(Draft.restore(store.value).path, 'farshore');
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('desktop: final Spanish sheet exports only when clicked', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(1200, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final store = _MemoryStore()..value = _completeDraft().serialize();
    Uint8List? exported;
    await tester.pumpWidget(
      WorkshopApp(
        store: store,
        saver: (bytes, name) async {
          expect(name, 'Ágata');
          exported = bytes;
        },
      ),
    );
    await tester.pumpAndSettle();
    expect(find.byKey(const ValueKey('finished-name')), findsOneWidget);
    expect(find.text('CREACIÓN DEL PERSONAJE'), findsOneWidget);
    expect(exported, isNull);
    await tester.tap(find.byKey(const ValueKey('pdf')));
    await tester.pumpAndSettle();
    expect(exported?.take(5), [37, 80, 68, 70, 45]);
    expect(tester.takeException(), isNull);
  });
}
