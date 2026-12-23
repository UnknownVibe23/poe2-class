# decisions.md — Append-only decision log

Template:

## D<NN>: <short title>
- Context: <why a decision was needed>
- Decision: <what was chosen>
- Alternatives: <what else was considered>
- Decided-by: planner | coding-agent
- Status: Proposed in PR #N | Accepted in PR #N

Ritual: never edit old entries, except flipping "Proposed in PR #N" to
"Accepted in PR #N", which the NEXT card's first housekeeping commit does.

## D01: German meta description text
- Context: the card required a German one-sentence meta description but did not provide the wording.
- Decision: "Finde die Path-of-Exile-2-Klasse und Aszendenz, die zu deinem Spielstil passt – ein privater, inoffizieller Fan-Guide auf Deutsch."
- Alternatives: shorter generic description without the fan-guide note.
- Decided-by: coding-agent
- Status: Accepted in PR #1

## D02: Crest SVG internal geometry
- Context: the card specified the crest outline (radial gradient, double gold frame, corner ornaments, Cinzel initial, blood-red diamond) but not exact coordinates, sizes, or gradient stops.
- Decision: 200x200 viewBox, outer frame at 6px with 3px stroke and inner frame at 15px with 1px stroke, small rotated-square diamonds at the four corners, initial at font-size 86 baseline y=122, diamond centered at (100,148); gradient id made unique per class (`crestBg-<id>`) to avoid duplicate-id collisions when many crests render on one page.
- Alternatives: shared single gradient id (risk of duplicate ids in one document).
- Decided-by: coding-agent
- Status: Accepted in PR #1

## D03: CI test command uses a glob
- Context: the card specified `node --test tests/`, but on Node 22 that bare directory argument is treated as a module path and fails with MODULE_NOT_FOUND; glob patterns (`tests/*.test.mjs`) work.
- Decision: CI runs `node --test tests/*.test.mjs` (shell-expanded on ubuntu-latest).
- Alternatives: bare `node --test` (auto-discovery also works but runs any future test files too); literal card command (fails on Node 22).
- Decided-by: coding-agent
- Status: Accepted in PR #1

## D04: Minor presentational choices
- Context: the card specified components but not their exact placement/labels.
- Decision: one `.divider` under the header; weapons line prefixed with "Waffen: "; attribute badges styled with a blood-red border to distinguish them from gold tag chips; tab buttons use class `active` + `aria-selected`.
- Alternatives: no divider, bare weapons text, chips for attributes too.
- Decided-by: coding-agent
- Status: Accepted in PR #1

## D05: Ascendancy kurz line styled as a gold tagline
- Context: card poe-002 required the kurz line in the detail view to be "styled as a gold tagline" but did not specify exact CSS.
- Decision: `.asc-card p.kurz` with gold-bright color, italic style and an 8px bottom margin (specificity needed to override `.asc-card p { margin: 0 }`).
- Alternatives: reusing the `.chip` pill style or leaving the kurz as plain body text.
- Decided-by: coding-agent
- Status: Accepted in PR #2

## D06: Image requests send no Referer
- Context: the site is served from GitHub Pages; the image CDN rejects cross-origin requests that carry a Referer header (direct, Referer-free opens of the same URLs succeed).
- Decision: every generated <img> tag carries referrerpolicy="no-referrer", matching the proven-working Referer-free request shape.
- Alternatives: self-hosting images in the repo (public redistribution of copyrighted art on a public Pages site, rejected).
- Decided-by: planner
- Status: Accepted in PR #2

## D07: Artwork displayed uncropped
- Context: human feedback that cover-cropping cuts the artwork and the text baked into splash images.
- Decision: .class-art and .asc-art use object-fit: contain with the panel background, so every image is fully visible; letterboxing is accepted as a deliberate framed-portrait look.
- Alternatives: object-position tweaks with cover (still crops unpredictably across mixed portrait/splash sources).
- Decided-by: planner
- Status: Accepted in PR #2

## D08: Artwork at natural size
- Context: human feedback that contain-letterboxing bands look bad; cover was rejected earlier for cropping artwork and art-embedded text.
- Decision: .class-art and .asc-art render at natural aspect ratio (width 100%, height auto, no object-fit). Accepted tradeoff: layout shift while images load on first visit.
- Alternatives: cover with object-position (crops), contain with background (bands).
- Decided-by: planner
- Status: Accepted in PR #2

## D09: Quiz UI details not fixed by the card
- Context: card poe-003 specified the quiz data, scoring, flow, result template and fade-in verbatim, but not the concrete markup/CSS for the progress bar, option buttons, rank badges, result cards or tab state handling.
- Decision: question card is a .quiz-card panel with a "Frage X von 7" line and a 6px gold progress bar (width X/7); options are full-width buttons with min-height 48px; results are full-width tappable .result-card buttons with a gold "Platz N" pill, lazy class art via the existing classArt(), and the verbatim explanation template; the fade-in is a .fade-in class running a 200ms opacity keyframe on the question card and each result card; both tabs set class active + aria-selected per current hash; entering #/quiz resets the in-memory answers.
- Alternatives: progress as text only (card requires a bar), rank as plain text (card requires a badge), navigating result taps via location.assign instead of hash (breaks phone back button).
- Decided-by: coding-agent
- Status: Accepted in PR #3

## D10: Gender-neutral result explanation
- Context: the original template ("…genau hier spielt {name} ihre Stärken aus.") is grammatically wrong for masculine class names (e.g. Krieger, Mönch, Druide, Duellant, Schatten); flagged by the coding agent in PR #3 open questions.
- Decision: template is "Deine Antworten deuten auf {tagList} hin – das sind die Stärken von {name}."
- Alternatives: per-gender articles (needlessly complex).
- Decided-by: planner
- Status: Accepted in PR #3

## D11: Mercenary display name is "Söldner", internal id unchanged
- Context: the site called the Mercenary "Söldnerin", but the class is male; German press is unanimous ("Der Söldner"; mein-mmo lists "Geschlecht: Männlich").
- Decision: display name is "Söldner"; class and all three ascendancy descriptions use male forms; the internal id "soeldnerin" is kept unchanged to avoid breaking hash URLs, quiz weights and test fixtures.
- Alternatives: also rename the id (breaks links and fixtures for no user-visible gain).
- Decided-by: planner
- Status: Accepted in PR #4

## D12: "Methodisch" tag added to zauberin
- Context: methodical-caster answer vectors recommended the Söldner instead of the Zauberin.
- Decision: add "Methodisch" to the zauberin tags; verified scoring vector ["q1c","q2b","q3b","q4b","q5a","q6a","q7b"] now ranks zauberin first at 8 (next best 7, no tie).
- Alternatives: reweighting quiz answers (broader blast radius).
- Decided-by: planner
- Status: Accepted in PR #4

## D13: Quiz rebalance via tag and weight changes
- Context: across all 864 quiz answer combinations first place went to krieger 314 / moench 188 / jaegerin 2 / druide 1 / duellant 0 / schatten 0; moench, duellant and schatten shared identical tags and moench won ties by array order.
- Decision: tags krieger [Nahkampf,Robust,Einsteigerfreundlich], jaegerin [Nahkampf,Fernkampf,Schnell,Einsteigerfreundlich], duellant [Nahkampf,Schnell,Methodisch], schatten [Nahkampf,Komplex,Methodisch], druide [Nahkampf,Zauber,Komplex,Robust]; weights q1d/q6c Begleiter 3, q3b {Schnell 2, Methodisch 1}; verified even spread 40-131 wins per class.
- Alternatives: reweighting quiz answers only (insufficient), new vocabulary tags (bigger data model change).
- Decided-by: planner
- Status: Accepted in PR #5

## D14: Quiz answers persist across hash navigation
- Context: opening a class from quiz results and pressing back restarted the quiz because the route reset answers (D09 rule).
- Decision: quiz answers persist across hash navigation; reset ONLY via "Quiz neu starten" or explicit Quiz tab activation; supersedes the D09 reset rule.
- Alternatives: persisting to sessionStorage (survives reloads but untestable offline, not required).
- Decided-by: planner
- Status: Accepted in PR #5

## D15: Master-at-Arms shipped with 1.0
- Context: the Master-at-Arms desc claimed it arrives after the 1.0 start; GGG's official full-release page confirms both Duelist ascendancies (Knight, Master-at-Arms) shipped with 1.0 on 2026-12-11.
- Decision: desc rewritten (third weapon set, thrown weapons, expert in a thousand forms of combat).
- Alternatives: keep a release-note style caveat (wrong).
- Decided-by: planner
- Status: Accepted in PR #5

## D16: 1.0 rework text updates
- Context: 1.0 reworked the Mercenary reload (background reloads), Infernalist (hound pack, Demon Magus), Blood Mage (tendrils, reservoir, raising the slain) and Acolyte of Chayula (Decay, chaos ailments); Druid has Bear/Wolf/Wyvern forms via Talisman.
- Decision: Söldner/Infernalist/Blood Mage/Acolyte/Invoker descs and Druide desc + weapons updated accordingly, incl. "Sprenggeschosse"/"Blitzbolzen" wording and client terms "Zauberschutz"/"Abgründiger Lich".
- Decided-by: planner
- Status: Accepted in PR #5

## D17: German ascendancy names via nameDe field
- Context: German client uses German ascendancy names (cross-verified marvolomania.de + 4fansites.de against client data).
- Decision: new nameDe field per ascendancy; display shows "nameDe (name)" when they differ, single name when identical; desc first-mentions aligned to client names; English name stays the data key.
- Decided-by: planner
- Status: Accepted in PR #5

## D18: Martial Artist kurz/desc rewritten (illusions, runes, bells)
- Context: the Martial Artist kurz/desc claimed pure martial arts "ohne viel Magie" and mastery of "drei der sieben Hüllen-Techniken"; the official 0.5.0 patch notes instead describe a master of illusions empowered by runes socketed into his body, creating illusions, summoning illusory bells, and excelling at unarmed combat (no seven techniques documented).
- Decision: kurz and desc rewritten (illusions, runes, bells; magic acknowledged; Hüllen-Techniken claim dropped).
- Alternatives: keep the Hüllen-Techniken wording with corrected count "drei" (term itself unverified).
- Decided-by: planner
- Status: Proposed in PR #6

## D19: class weapon lists corrected (krieger/zauberin/hexe)
- Context: weapon lists were unverified; krieger listed "Zweihandhämmer, Schilde" (too narrow, wrong type name) and zauberin/hexe both listed "Zauberstäbe, Fokus" (identical). Official class data: Warrior = maces and shields; Sorceress = staves and wands, focus off-hand; Witch = wands and sceptres (sceptres for Spirit/minions).
- Decision: krieger "Streitkolben, Schilde"; zauberin "Stäbe, Zauberstäbe, Fokus"; hexe "Zauberstäbe, Zepter, Fokus". German base-type names approved by Michael; a wording amendment can follow if the client differs.
- Decided-by: planner
- Status: Proposed in PR #6

## D20: Smith of Kitava kurz/desc rewritten (no "verflucht", normal body armour restriction)
- Context: the Smith of Kitava kurz claimed he "verflucht" weapons (unsupported); official sources describe master blacksmiths who forge their weapon "quite literally", and the ascendancy's Smith's Masterwork restricts him to a Normal Body Armour.
- Decision: kurz rewritten and one desc clause added stating the normal-body-armour restriction.
- Decided-by: planner
- Status: Proposed in PR #6

## D21: Shaman kurz generalized to all shapeshift forms
- Context: the Shaman kurz said "Verwandelt sich in den Bären", but shapeshift forms (bear, wolf, wyvern) are Druid class-wide, not Shaman-exclusive or bear-only.
- Decision: kurz rewritten to cover Wildgestalten generally ("Bär, Wolf oder Wyvern").
- Decided-by: planner
- Status: Proposed in PR #6

## D22: Lich desc ending fixed for gender consistency
- Context: the Lich desc opens masculine ("Der Lich", per client "der Lich") but ended "Die düsterste Hexe von allen" (gender clash).
- Decision: ending replaced with "Der düsterste Pakt, den eine Hexe eingehen kann." — the Hexe remains the player-class reference, the sentence subject stays masculine.
- Alternatives: "Der düsterste Hexenmeister von allen."
- Decided-by: planner
- Status: Proposed in PR #6
