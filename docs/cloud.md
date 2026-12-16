# Codex Cloud (Linux, Flutter Web)

One environment, one repository: `catirito/Daggerheart-Companion`. Do not add production credentials or enable agent network access merely to fetch dependencies. Use the setup stage for public toolchain and package installation. Flutter Web works on Linux; it is not an iOS signing/build environment.

Setup, from the checkout root:

    bash tool/cloud-setup.sh

Codex task verification:

    export PATH="$HOME/.daggerheart-flutter/bin:$PATH"
    flutter analyze
    flutter test
    flutter build web --release --no-web-resources-cdn
    git rev-parse HEAD

This app is not publicly deployed by the development task. To try it locally, use `flutter run -d chrome` or serve the release `build/web` directory. Test on Safari/iPhone separately before treating it as device-verified. Private browser storage can be unavailable or cleared; keep the export if the draft matters.
