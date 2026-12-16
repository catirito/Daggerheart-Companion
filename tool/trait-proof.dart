import '../lib/draft.dart';

void main() {
  final draft = Draft();
  draft.traits
    ..clear()
    ..addAll([2, 1, 0, 0, 0, 0]);
  if (draft.issue(Phase.traits) != 'traits') {
    throw StateError('Expected invalid trait allocation to be rejected');
  }
  draft.traits
    ..clear()
    ..addAll([0, 1, -1, 2, 1, 0]);
  if (draft.issue(Phase.traits) != null) {
    throw StateError('Expected valid trait allocation to be accepted');
  }
}
