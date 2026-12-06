# Project memory

## Product intent & audience

- Angular app for bingo/tambola: a number-caller game plus personal tambola tickets.
- Casual single-session players; round-based flow.

## Brand personality & voice

- Fun, game-show-like feel (flashing animations during calls).
- Voice concise; confirms what changed and what the user will see next.

## Visual design & UX direction

- App now starts on a **home screen** with two large buttons:
  - "Generate Tambola Grid" (blue) → 1–100 number caller grid.
  - "Generate Player Ticket" (green) → fresh tambola ticket.
- Caller grid: grey boxes; called numbers turn red **permanently** for the round (cumulative). New round resets to grey.
- Ticket: authentic 3×9 layout, 15 numbers, column ranges (col 1: 1–9, col 2: 10–19, …). Grey numbers toggle red/grey on tap (manual daubing).
- Navigation via "Back to home"/"Back to game" buttons on each screen.
- Playful interactions preferred (flashing on newly called numbers); flashing pauses when game is paused.

## Decisions, constraints & rationale

- Spacebar toggles pause/resume, synced with Pause/Resume button (label shows state).
- Called numbers persist red — user explicitly rejected "only last called is red".
- Ticket generation is rate-limited: 5-minute cooldown with countdown shown on the disabled button (now surfaced on the home screen's ticket button).
- Leaving the caller grid via "Back to home" ends the current game; returning starts a fresh round.
- Opening the ticket pauses the running game.

## Open questions & assumptions

- Number range for caller now 1–100 (per latest request); ticket still uses standard tambola ranges — confirm consistency intent.
- Whether leaving the ticket view (vs. opening it) also pauses/resumes the game is unconfirmed.
- Whether the cooldown persists across rounds or resets is unconfirmed.
- Whether the home screen should preserve in-progress game state (currently leaving ends the game) is unconfirmed.
- No `.bolt/prompt` global instructions present.