import 'package:daggerheart_companion/draft.dart';
import 'package:daggerheart_companion/storage.dart';
import 'package:daggerheart_companion/workshop.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';

class _LocalStore implements DraftStore {
  String? saved;
  @override
  Future<String?> read() async => saved;
  @override
  Future<void> write(String payload) async {
    saved = payload;
  }
}

void main() {
  testWidgets(
    'a phone-width browser journey reaches a Spanish sheet and export',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final store = _LocalStore();
      List<int>? downloaded;
      await tester.pumpWidget(
        WorkshopApp(
          store: store,
          saver: (bytes, _) async {
            downloaded = bytes;
          },
        ),
      );
      await tester.pumpAndSettle();

      Future<void> tap(Finder finder) async {
        await tester.ensureVisible(finder);
        await tester.tap(finder);
        await tester.pumpAndSettle();
      }

      Finder key(String key) => find.byKey(ValueKey(key));
      Future<void> select(String id) => tap(key(id));
      Future<void> next() => tap(key('continue'));
      Future<void> type(String id, String text) async {
        final field = key(id);
        await tester.ensureVisible(field);
        await tester.enterText(field, text);
        FocusManager.instance.primaryFocus?.unfocus();
        await tester.pumpAndSettle();
      }

      await select('pathfinder');
      await select('farshore');
      await next();
      await select('riverkin');
      await select('orchard');
      await next();
      final values = ['+2', '+1', '+1', '0', '0', '-1'];
      for (var i = 0; i < values.length; i++) {
        await tap(key('trait-$i-null'));
        final menuItem = key('score-option-$i-${int.parse(values[i])}')
            .hitTestable();
        await tap(menuItem.last);
      }
      await next();
      await select('reedblade');
      await select('buckler');
      await select('windbow');
      expect(key('buckler'), findsNothing);
      await select('felt');
      await select('journey');
      await next();
      await type('name', 'Ágata');
      await type('story', 'La guía del río');
      await next();
      await type('first-experience', 'Viajó por el río');
      await type('second-experience', 'Aprendió a dibujar mapas');
      await next();
      await select('scentofrain');
      await select('trailmark');
      await next();

      expect(key('finished-name'), findsOneWidget);
      expect(Draft.restore(store.saved).complete, isTrue);
      expect(Draft.restore(store.saved).offhand, isNull);
      await tap(key('language'));
      await tap(find.text('Español').last);
      expect(find.text('Ficha de personaje'), findsOneWidget);
      expect(find.text('Ágata'), findsOneWidget);
      expect(Draft.restore(store.saved).spanish, isTrue);
      expect(Draft.restore(store.saved).phase, Phase.review);
      await tap(key('pdf'));
      expect(downloaded?.take(5), [37, 80, 68, 70, 45]);
      expect(tester.takeException(), isNull);
    },
  );
}
