# Web-first character workshop

## Outcome and boundaries

Build a responsive Flutter wizard that reaches a browser character sheet and a separately generated PDF. English defaults; switching to Castilian Spanish preserves every choice. Only fictional sample text and original UI sigils are permitted until the corresponding game material is licensed for an interactive app. No accounts, telemetry, repository visibility change, or hosting deployment. This is a prototype, not a rules-complete official character builder.

## Observable acceptance

1. A narrow or wide browser shows one creation stage at a time: role and specialty, heritage, traits, gear, identity, experiences, starting abilities, review.
2. Missing required inputs cannot silently advance. Scores have a fixed multiset; two-handed equipment excludes off-hand equipment; abilities depend on role; editing a role clears incompatible choices.
3. Refreshing the browser restores the current step, language and entered choices. A corrupt payload does not crash the app. Storage is browser-local, not a guarantee of persistence in private mode or across devices.
4. A valid character can be read in the browser or downloaded as a structured, independently styled PDF matching the current language; no official PDF is embedded.
5. The public repo contains no official art, layout, card text, bulk rules dataset or product logo. Native platforms remain a later delivery.

## Provenance and inclusion gate

- Fictional catalog choices and geometric sigils: original to this prototype.
- English and Castilian interface strings: original; they do not represent a publisher translation.
- PDF: generated from draft data with an original layout and standard PDF fonts; handles Latin-1 (including Castilian accents). Unsupported non-Latin characters are replaced in PDF, not on the browser sheet.
- Official content, publisher branding, artwork and PDF templates: not included. Before adding any, record the asset identifier, source, permission text and version, permitted formats and territories, and any required attribution.
