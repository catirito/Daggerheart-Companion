import 'platform.dart' as platform;

abstract interface class DraftStore {
  Future<String?> read();
  Future<void> write(String payload);
}

class BrowserDraftStore implements DraftStore {
  @override
  Future<String?> read() async => platform.loadDraft();

  @override
  Future<void> write(String payload) async => platform.storeDraft(payload);
}
