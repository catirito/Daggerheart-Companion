import 'dart:typed_data';

String? loadDraft() => null;
void storeDraft(String payload) {
  throw UnsupportedError('Native draft storage is not implemented.');
}

void downloadPdf(Uint8List bytes, String name) {
  throw UnsupportedError('The prototype exports PDFs in the browser only.');
}

void openPublisher() {
  throw UnsupportedError(
    'The prototype opens publisher resources in the browser only.',
  );
}

void setPageLanguage(bool spanish) {}
