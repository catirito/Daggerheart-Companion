import 'dart:js_interop';
import 'dart:typed_data';

import 'package:web/web.dart' as web;

const _key = 'character_workshop.draft.v1';
String? loadDraft() => web.window.localStorage.getItem(_key);
void storeDraft(String payload) =>
    web.window.localStorage.setItem(_key, payload);

void downloadPdf(Uint8List bytes, String name) {
  final blob = web.Blob(
    [bytes.toJS].toJS,
    web.BlobPropertyBag(type: 'application/pdf'),
  );
  final url = web.URL.createObjectURL(blob);
  final anchor = web.HTMLAnchorElement()
    ..href = url
    ..download = '$name.pdf';
  web.document.body?.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Safari may resolve the URL after the click's synchronous stack has finished.
  Future<void>.delayed(
    const Duration(seconds: 30),
    () => web.URL.revokeObjectURL(url),
  ).ignore();
}

void openPublisher() {
  web.window.open(
    'https://www.daggerheart.com/downloads/',
    '_blank',
    'noopener,noreferrer',
  );
}

void setPageLanguage(bool spanish) {
  web.document.documentElement?.setAttribute('lang', spanish ? 'es' : 'en');
}
