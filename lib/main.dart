import 'package:flutter/material.dart';

import 'storage.dart';
import 'workshop.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(WorkshopApp(store: BrowserDraftStore()));
}
