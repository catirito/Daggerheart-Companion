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
    ..story = 'Ágata dibujaba mapas para los barqueros del río. Una crecida borró el único sendero a su aldea. Ahora viaja para encontrar una ruta que su gente pueda usar todo el año.'
    ..connection = 'Nora, la barquera que le enseñó a leer las corrientes.'
    ..firstExperience = 'Río de invierno'
    ..secondExperience = 'Cartas de navegación'
    ..toggleAbility('trailmark')
    ..toggleAbility('scentofrain')
    ..spanish = true
    ..phase = Phase.review;
  await File(args.single).writeAsBytes(await buildSheetPdf(d));
}
