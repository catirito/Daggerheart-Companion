import 'dart:convert';

import 'catalog.dart';

enum Phase {
  role,
  heritage,
  traits,
  gear,
  identity,
  experiences,
  abilities,
  review,
}

class Draft {
  Phase phase = Phase.role;
  bool spanish = false;
  String? role, path, ancestry, community, weapon, offhand, protection, pack;
  String name = '',
      pronouns = '',
      story = '',
      connection = '',
      firstExperience = '',
      secondExperience = '';
  final List<int?> traits = List<int?>.filled(6, null, growable: true);
  final Set<String> abilityIds = {};

  void chooseRole(String id) {
    if (role == id || findChoice(roles, id) == null) return;
    role = id;
    path = null;
    abilityIds.clear();
  }

  void chooseWeapon(String id) {
    if (findChoice(weapons, id) == null) return;
    weapon = id;
    if (id == 'windbow') offhand = null;
  }

  void toggleAbility(String id) {
    if (findChoice(abilities[role] ?? [], id) == null) return;
    if (abilityIds.remove(id)) return;
    if (abilityIds.length < 2) abilityIds.add(id);
  }

  String? issue(Phase value) {
    switch (value) {
      case Phase.role:
        return findChoice(roles, role) != null &&
                findChoice(paths[role] ?? [], path) != null
            ? null
            : 'role';
      case Phase.heritage:
        return findChoice(ancestries, ancestry) != null &&
                findChoice(communities, community) != null
            ? null
            : 'heritage';
      case Phase.traits:
        if (traits.length != scores.length || traits.contains(null))
          return 'traits';
        final sorted = traits.cast<int>().toList()..sort();
        for (var i = 0; i < scores.length; i++) {
          if (scores[i] != sorted[i]) return 'traits';
        }
        return null;
      case Phase.gear:
        final handValid = weapon == 'windbow'
            ? offhand == null
            : findChoice(secondary, offhand) != null;
        return findChoice(weapons, weapon) != null &&
                handValid &&
                findChoice(armor, protection) != null &&
                findChoice(kits, pack) != null
            ? null
            : 'gear';
      case Phase.identity:
        return name.trim().isNotEmpty ? null : 'identity';
      case Phase.experiences:
        final a = firstExperience.trim().toLowerCase(),
            b = secondExperience.trim().toLowerCase();
        return a.isNotEmpty && b.isNotEmpty && a != b ? null : 'experiences';
      case Phase.abilities:
        return abilityIds.length == 2 &&
                abilityIds.every(
                  (id) => findChoice(abilities[role] ?? [], id) != null,
                )
            ? null
            : 'abilities';
      case Phase.review:
        return complete ? null : 'review';
    }
  }

  Phase get firstUnfinished {
    for (final step in Phase.values.take(Phase.review.index)) {
      if (issue(step) != null) return step;
    }
    return Phase.review;
  }

  bool get complete => firstUnfinished == Phase.review;

  String serialize() => jsonEncode({
    'version': 1,
    'phase': phase.name,
    'spanish': spanish,
    'role': role,
    'path': path,
    'ancestry': ancestry,
    'community': community,
    'weapon': weapon,
    'offhand': offhand,
    'protection': protection,
    'pack': pack,
    'name': name,
    'pronouns': pronouns,
    'story': story,
    'connection': connection,
    'firstExperience': firstExperience,
    'secondExperience': secondExperience,
    'traits': traits,
    'abilityIds': abilityIds.toList(),
  });

  static Draft restore(String? serialized) {
    final d = Draft();
    if (serialized == null || serialized.length > 12000) return d;
    Object? payload;
    try {
      payload = jsonDecode(serialized);
    } on FormatException {
      return d;
    }
    if (payload is! Map<String, dynamic> || payload['version'] != 1) return d;
    String? id(String key, List<Choice> list) => findChoice(
      list,
      payload is Map && payload[key] is String ? payload[key] as String : null,
    )?.id;
    String field(String key, int limit) {
      final result = payload is Map ? payload[key] : null;
      if (result is! String) return '';
      return result.length > limit ? result.substring(0, limit) : result;
    }

    d.spanish = payload['spanish'] == true;
    d.role = id('role', roles);
    d.path = id('path', paths[d.role] ?? []);
    d.ancestry = id('ancestry', ancestries);
    d.community = id('community', communities);
    d.weapon = id('weapon', weapons);
    d.offhand = d.weapon == 'reedblade' ? id('offhand', secondary) : null;
    d.protection = id('protection', armor);
    d.pack = id('pack', kits);
    d.name = field('name', 80);
    d.pronouns = field('pronouns', 80);
    d.story = field('story', 500);
    d.connection = field('connection', 180);
    d.firstExperience = field('firstExperience', 80);
    d.secondExperience = field('secondExperience', 80);
    final rawTraits = payload['traits'];
    if (rawTraits is List && rawTraits.length == 6) {
      for (var i = 0; i < rawTraits.length; i++) {
        final score = rawTraits[i];
        if (score is int && scores.contains(score)) d.traits[i] = score;
      }
    }
    final rawAbilities = payload['abilityIds'];
    if (rawAbilities is List) {
      for (final ability in rawAbilities.whereType<String>()) {
        if (findChoice(abilities[d.role] ?? [], ability) != null)
          d.abilityIds.add(ability);
        if (d.abilityIds.length == 2) break;
      }
    }
    for (final phase in Phase.values) {
      if (phase.name == payload['phase'] &&
          phase.index <= d.firstUnfinished.index)
        d.phase = phase;
    }
    return d;
  }
}
