import 'dart:io';

import '../lib/draft.dart';
import '../lib/sheet.dart';

Future<void> main(List<String> args) async {
  if (args.length != 1) throw ArgumentError('Provide an output PDF path.');
  final d = Draft()
    ..chooseRole('pathfinder')
    ..path = 'farshore'
    ..ancestry = 'riverkin'
    ..community = 'orchard'
    ..traits.setAll(0, [2, 1, 1, 0, 0, -1])
    ..chooseWeapon('windbow')
    ..protection = 'felt'
    ..pack = 'journey'
    ..name = 'Ágata (demo)'
    ..story = List.filled(19, 'Encontró la ruta.').join(' ')
    ..firstExperience = 'Río de invierno'
    ..secondExperience = 'Cartas de navegación'
    ..toggleAbility('trailmark')
    ..toggleAbility('scentofrain')
    ..spanish = true
    ..phase = Phase.review;
  await File(args.single).writeAsBytes(await buildSheetPdf(d));
}
