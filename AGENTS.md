# AGENTS.md — Rules for AI coding agents

## Git model
- One branch per task card: `task/<card-id>`. One PR per card. Small,
  conventional commits referencing the card id (`poe-001: ...`).
- Never commit to or push `main`. Only the human merges.
- PR body sections: (1) What was implemented, one sentence per file,
  (2) Deviations and why, (3) New decisions.md entries, (4) Open
  questions for the human.

## Scope discipline
- Implement exactly the task card. No drive-by refactors, no extra
  features, no new dependencies unless the card names them.
- Planner-authored artifacts (German texts, data, schemas) are VERBATIM.
  Do not rewrite or improve them. Objections go into the PR open
  questions, never into silent edits.
- Anything the card does not specify is a STOP-and-ask, never a guess.

## Test policy
- Every change ships tests; CI runs on every PR.
- Tests stay OFFLINE: no network, no real APIs, no secrets, temp dirs
  only. Use Node's built-in node\:test and node\:vm; no new dev
  dependencies.
- The site stays a single self-contained index.html with inline CSS/JS
  and no external JavaScript.

## Docs duties
- Keep PROJECT.md's Status section current at the end of each task.
- Append a decisions.md entry for every choice the card did not specify.
- All code comments, commit messages and docs are in English. The only
  German content is user-facing website text from the card.
