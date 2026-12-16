import 'draft.dart';

const phaseLabels = {
  Phase.role: ['Role & specialty', 'Rol y especialidad'],
  Phase.heritage: ['Heritage', 'Origen'],
  Phase.traits: ['Traits', 'Rasgos'],
  Phase.gear: ['Equipment', 'Equipo'],
  Phase.identity: ['Identity & story', 'Identidad e historia'],
  Phase.experiences: ['Experiences', 'Experiencias'],
  Phase.abilities: ['Starting abilities', 'Capacidades iniciales'],
  Phase.review: ['Character sheet', 'Ficha de personaje'],
};

const phaseGuides = {
  Phase.role: [
    'Choose how you help the group, then narrow your focus.',
    'Elige cómo ayudas al grupo y luego tu especialidad.',
  ],
  Phase.heritage: [
    'Pick a lineage and the community that raised you.',
    'Elige un linaje y la comunidad que te crió.',
  ],
  Phase.traits: [
    'Assign +2, +1, +1, 0, 0 and −1 once across your six traits.',
    'Reparte +2, +1, +1, 0, 0 y −1 entre los seis rasgos.',
  ],
  Phase.gear: [
    'Pick a primary weapon, protection and a pack. A two-handed weapon removes the companion slot.',
    'Elige un arma principal, protección y mochila. Un arma de dos manos elimina el espacio auxiliar.',
  ],
  Phase.identity: [
    'Name the character and add enough detail for a first scene.',
    'Pon nombre al personaje y añade detalles para una primera escena.',
  ],
  Phase.experiences: [
    'Give your character two different past experiences. Each has a +2 bonus in this demo.',
    'Dale dos experiencias previas distintas. En esta demo, cada una tiene un bonificador de +2.',
  ],
  Phase.abilities: [
    'Select two starting abilities available to your role.',
    'Selecciona dos capacidades iniciales disponibles para tu rol.',
  ],
  Phase.review: [
    'Keep this browser sheet open at the table, or download a printable copy.',
    'Abre esta ficha durante la partida o descarga una copia para imprimir.',
  ],
};

String local(bool es, String en, String spanish) => es ? spanish : en;
String phaseText(Phase phase, bool es) => phaseLabels[phase]![es ? 1 : 0];
String guideText(Phase phase, bool es) => phaseGuides[phase]![es ? 1 : 0];
String demonstration(bool es) => local(
  es,
  'Unofficial prototype • fictional test content',
  'Prototipo no oficial • contenido de prueba ficticio',
);
String signed(int n) => n > 0 ? '+$n' : '$n';

String issueText(String issue, bool es) => switch (issue) {
  'role' => local(
    es,
    'Choose a role and specialty to continue.',
    'Elige un rol y una especialidad para continuar.',
  ),
  'heritage' => local(
    es,
    'Choose both a lineage and a community.',
    'Elige un linaje y una comunidad.',
  ),
  'traits' => local(
    es,
    'Use each score exactly as shown in the score pool.',
    'Usa las puntuaciones exactamente como aparecen en la reserva.',
  ),
  'gear' => local(
    es,
    'Select all required equipment.',
    'Selecciona todo el equipo obligatorio.',
  ),
  'identity' => local(
    es,
    'Enter a character name.',
    'Introduce un nombre de personaje.',
  ),
  'experiences' => local(
    es,
    'Enter two different experiences.',
    'Introduce dos experiencias distintas.',
  ),
  'abilities' => local(
    es,
    'Choose exactly two abilities for your role.',
    'Elige exactamente dos capacidades para tu rol.',
  ),
  _ => local(
    es,
    'Finish the previous steps first.',
    'Completa antes los pasos anteriores.',
  ),
};
