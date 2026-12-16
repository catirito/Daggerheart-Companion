import 'package:daggerheart_companion/draft.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('six invented trait scores must match the required multiset', () {
    final draft = Draft();
    draft.traits
      ..clear()
      ..addAll([2, 1, 0, 0, 0, 0]);
    expect(draft.issue(Phase.traits), 'traits');
    draft.traits
      ..clear()
      ..addAll([0, 1, -1, 2, 1, 0]);
    expect(draft.issue(Phase.traits), isNull);
  });
}
