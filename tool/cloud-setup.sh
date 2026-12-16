#!/usr/bin/env bash
set -euo pipefail
version=3.50.3
root="$HOME/.daggerheart-flutter"
if [[ ! -x "$root/bin/flutter" ]]; then
  git clone --depth 1 --branch "$version" https://github.com/flutter/flutter.git "$root"
fi
git -C "$root" describe --tags --exact-match | grep -Fx "$version"
export PATH="$root/bin:$PATH"
flutter config --no-analytics
flutter precache --web --linux
if [[ -f pubspec.lock ]]; then
  flutter pub get --enforce-lockfile
else
  flutter pub get
fi
