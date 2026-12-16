# Daggerheart Companion

**Character Workshop** is a Flutter Web prototype for a mobile-friendly, step-by-step tabletop character creation flow. It is unofficial and entirely fictional at this stage: no official game data, images, logos or forms are bundled.

- Finish eight guided stages and read the resulting character sheet in the browser.
- Switch English / Español at any step without changing the character.
- Recover a draft after refreshing on the same browser and device.
- Export a standalone, printable PDF with an original layout.

See [the scope and acceptance cases](docs/brief.md) and [Codex Cloud setup](docs/cloud.md).

```sh
flutter pub get
flutter analyze
flutter test
flutter run -d chrome
flutter build web --release --no-web-resources-cdn
```

[Official rules and reference](https://www.daggerheart.com/srd/) · [Official downloads](https://www.daggerheart.com/downloads/). The links lead to the publisher; the documents are not copied into this project. A game-licensed content pack, exact game mechanics, official sheet export, Safari/iPhone validation and native builds are separate milestones.
