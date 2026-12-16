/// Fictional demo catalog. No game text, card wording, art or sheets.
class Choice {
  const Choice(
    this.id,
    this.en,
    this.es,
    this.enHint,
    this.esHint,
    this.symbol,
  );
  final String id, en, es, enHint, esHint;
  final int symbol;
  String label(bool spanish) => spanish ? es : en;
  String hint(bool spanish) => spanish ? esHint : enHint;
}

const roles = [
  Choice(
    'pathfinder',
    'Pathfinder',
    'Guía de sendas',
    'Reads the terrain and finds a way through.',
    'Lee el terreno y encuentra el camino.',
    0,
  ),
  Choice(
    'lorekeeper',
    'Lorekeeper',
    'Cronista',
    'Finds the forgotten stories behind everyday things.',
    'Descubre las historias olvidadas de lo cotidiano.',
    1,
  ),
  Choice(
    'sentinel',
    'Sentinel',
    'Vigía',
    'Stands first between the group and trouble.',
    'Se coloca entre el grupo y los problemas.',
    2,
  ),
];

const paths = {
  'pathfinder': [
    Choice(
      'farshore',
      'Far Shore',
      'Costa Lejana',
      'Plans a safe route.',
      'Planea una ruta segura.',
      0,
    ),
    Choice(
      'wildtrace',
      'Wild Trace',
      'Huella Salvaje',
      'Notices what others miss.',
      'Ve lo que otros pasan por alto.',
      2,
    ),
  ],
  'lorekeeper': [
    Choice(
      'scribe',
      'Waking Scribe',
      'Escriba del Alba',
      'Keeps a record of the impossible.',
      'Deja constancia de lo imposible.',
      1,
    ),
    Choice(
      'lantern',
      'Lantern Voice',
      'Voz del Farol',
      'Makes difficult stories easy to remember.',
      'Hace memorables las historias difíciles.',
      3,
    ),
  ],
  'sentinel': [
    Choice(
      'ironroot',
      'Iron Root',
      'Raíz de Hierro',
      'Never gives up their ground.',
      'No cede terreno.',
      2,
    ),
    Choice(
      'bluewatch',
      'Blue Watch',
      'Guardia Azul',
      'Knows when to call for help.',
      'Sabe cuándo pedir ayuda.',
      0,
    ),
  ],
};

const ancestries = [
  Choice(
    'riverkin',
    'Riverkin',
    'Linaje del Río',
    'At home in running water.',
    'En su elemento en aguas corrientes.',
    0,
  ),
  Choice(
    'emberfolk',
    'Emberfolk',
    'Gente Brasa',
    'Warmth follows in their wake.',
    'El calor les acompaña.',
    3,
  ),
  Choice(
    'mossborn',
    'Mossborn',
    'Linaje del Musgo',
    'Finds strength in quiet places.',
    'Encuentra fuerza en lugares tranquilos.',
    2,
  ),
];
const communities = [
  Choice(
    'tideguild',
    'Tide Guild',
    'Gremio de Mareas',
    'Raised among boat-builders.',
    'Criado entre constructores de barcos.',
    0,
  ),
  Choice(
    'orchard',
    'High Orchard',
    'Huerto Alto',
    'Raised on a windy ridge.',
    'Criado en una cresta ventosa.',
    2,
  ),
  Choice(
    'library',
    'Travelling Archive',
    'Archivo Itinerante',
    'Raised among travelling scholars.',
    'Criado entre estudiosos viajeros.',
    1,
  ),
];

const traitLabels = [
  ['Movement', 'Movimiento'],
  ['Might', 'Vigor'],
  ['Precision', 'Precisión'],
  ['Awareness', 'Percepción'],
  ['Bearing', 'Porte'],
  ['Learning', 'Saber'],
];
const scores = [-1, 0, 0, 1, 1, 2];

const weapons = [
  Choice(
    'reedblade',
    'Reedblade',
    'Hoja de junco',
    'One hand; leaves room for a companion item.',
    'Una mano; deja sitio para un objeto auxiliar.',
    2,
  ),
  Choice(
    'windbow',
    'Windbow',
    'Arco del viento',
    'Two hands; no companion item.',
    'Dos manos; sin objeto auxiliar.',
    0,
  ),
];
const secondary = [
  Choice(
    'buckler',
    'Wicker buckler',
    'Rodela de mimbre',
    'Small shielding item.',
    'Escudo pequeño.',
    2,
  ),
  Choice(
    'light',
    'Hooded light',
    'Luz encapuchada',
    'A useful travelling light.',
    'Una luz útil en el camino.',
    3,
  ),
];
const armor = [
  Choice(
    'felt',
    'Felt coat',
    'Abrigo de fieltro',
    'A light travelling layer.',
    'Capa ligera para viajar.',
    3,
  ),
  Choice(
    'bark',
    'Bark guard',
    'Coraza de corteza',
    'A stiff protective shell.',
    'Cubierta rígida y protectora.',
    2,
  ),
];
const kits = [
  Choice(
    'journey',
    'Journey pack',
    'Mochila de viaje',
    'Rope, chalk and dry provisions.',
    'Cuerda, tiza y provisiones secas.',
    1,
  ),
  Choice(
    'camp',
    'Camp pack',
    'Mochila de campamento',
    'Blanket, tinder and tin cup.',
    'Manta, yesca y taza de hojalata.',
    3,
  ),
];

const abilities = {
  'pathfinder': [
    Choice(
      'scentofrain',
      'Scent of Rain',
      'Olor a lluvia',
      'Recognize an approaching storm.',
      'Reconoce una tormenta que se acerca.',
      0,
    ),
    Choice(
      'slowfoot',
      'Soft Step',
      'Paso leve',
      'Leave fewer tracks behind.',
      'Deja menos huellas.',
      2,
    ),
    Choice(
      'trailmark',
      'Trail Mark',
      'Marca de camino',
      'Make a route easy to retrace.',
      'Haz que sea fácil volver por una ruta.',
      1,
    ),
  ],
  'lorekeeper': [
    Choice(
      'inkthread',
      'Ink Thread',
      'Hilo de tinta',
      'Link two clues in your notes.',
      'Relaciona dos pistas en tus notas.',
      1,
    ),
    Choice(
      'oldword',
      'Old Word',
      'Palabra antigua',
      'Recall an unusual expression.',
      'Recuerda una expresión poco común.',
      3,
    ),
    Choice(
      'lifeline',
      'Story Line',
      'Hilo narrativo',
      'Share a useful analogy.',
      'Comparte una analogía útil.',
      0,
    ),
  ],
  'sentinel': [
    Choice(
      'brace',
      'Brace',
      'Aguanta',
      'Set yourself for an impact.',
      'Prepárate para un impacto.',
      2,
    ),
    Choice(
      'rally',
      'Rally Signal',
      'Señal de reunión',
      'Give the group a point to regroup.',
      'Da al grupo un punto para reagruparse.',
      3,
    ),
    Choice(
      'watchlight',
      'Watchlight',
      'Luz de guardia',
      'Set a visible patrol marker.',
      'Coloca una marca visible de patrulla.',
      0,
    ),
  ],
};

Choice? findChoice(List<Choice> choices, String? id) {
  for (final choice in choices) {
    if (choice.id == id) return choice;
  }
  return null;
}
