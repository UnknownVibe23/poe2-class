# PROJECT.md — poe2-class

Goal: a private, single-file German website (index.html, inline CSS/JS,
no frameworks) that helps casual Path of Exile 2 players find a class and
ascendancy they will enjoy. Mobile-first (360-430px), dark gothic PoE 2
look (gold/blood-red, Cinzel serif headings), fully German UI, English
code. Private use only.

## Phases
1. poe-001: Bootstrap + design system + class data + class gallery
   (ends playable: all 10 classes browsable on a phone).
2. poe-002: 26 full ascendancy descriptions + real image URL table
   with SVG fallback.
3. poe-003: Quiz (~7 questions), scoring, top-3 results, transitions.

## Status (coder updates at end of each task)
- 2026-12-23: Card poe-001 in progress.
- 2026-12-23: Card poe-001 complete: class gallery + detail views shipped in PR #1; 6/6 offline tests pass.
- 2026-12-23: Card poe-002 complete: site renamed to "PoE 2 Klassenübersicht", 26 full German ascendancy descriptions and real hotlinked artwork with SVG fallback shipped; all offline tests pass.
- 2026-12-23: Amendment poe-002a complete: all generated image tags now send referrerpolicy="no-referrer" so the CDN accepts the Referer-free requests from GitHub Pages.
- 2026-12-23: Amendment poe-002b complete: class and ascendancy artwork now render uncropped via object-fit: contain on the dark panel background.
- 2026-12-23: Amendment poe-002c complete: artwork now renders at natural size (width 100%, height auto, no object-fit) with no cropping and no letterbox bands.
- 2026-12-23: Card poe-003 complete: 7-question playstyle quiz with tag-weight scoring, top-3 results with class art and explanations, both tabs enabled; 20/20 offline tests pass.
- 2026-12-23: Amendment poe-003a complete: quiz result explanation template replaced with the gender-neutral wording "Deine Antworten deuten auf {tagList} hin – das sind die Stärken von {name}." (decision D10); all offline tests pass.
- 2026-12-23: Card poe-004 complete: German proofread fixes, Mercenary renamed to "Söldner" (id "soeldnerin" kept), "Methodisch" tag added to zauberin, decisions D11/D12 logged; all offline tests pass.
- 2026-12-23: Card poe-005 complete: quiz rebalance (tags + weights, even 40-131 first-place spread over all 864 combinations), quiz answers persist across hash navigation (reset only via restart button or Quiz tab), 1.0 rework text updates incl. Master-at-Arms shipped with 1.0, German ascendancy names via nameDe; decisions D13-D17 logged; section F skipped (empty DIMS table); 35/35 offline tests pass.
- 2026-12-23: Card poe-006 complete: Martial-Artist-Neufassung, Waffen-Korrekturen (krieger/zauberin/hexe), Smith-of-Kitava-Restriktion, Shaman-kurz, Lich-Endung; decisions D18-D22 logged; 37/37 offline tests pass.
