# Project memory

## Product intent & audience

- Angular app implementing a bingo/tambola number-caller game: numbers drawn automatically, shown in a grid, with pause/resume and new-round controls.
- Casual single-session players; round-based flow plus a personal tambola ticket feature.

## Brand personality & voice

- Fun, game-show-like feel (flashing animations during calls).
- Voice concise; confirms what changed and what the user will see next.

## Visual design & UX direction

- Main number grid: grey boxes by default; called numbers turn red **permanently** for the round (cumulative, not just latest call). New round resets to grey.
- Tambola ticket view: authentic 3-row × 9-column layout, 15 numbers, column-appropriate ranges (col 1: 1–9, col 2: 10–19, …). Ticket numbers are grey and toggleable red/grey on tap (manual daub marking). "Back to game" button returns to grid.
- Playful interactions preferred (flashing on newly called numbers); flashing pauses when game is paused.

## Decisions, constraints & rationale

- Spacebar toggles pause/resume, synced with Pause/Resume button (label shows state).
- Called numbers persist red — user explicitly rejected "only last called is red".
- "Generate Tambola Ticket" button sits at bottom; visible only before a game is running — hidden once play starts. Opening the ticket pauses the running game.
- Ticket regeneration is rate-limited: 5-minute cooldown after generating, with a countdown shown on the disabled button.

## Open questions & assumptions

- Number range/board size not confirmed (assumed standard tambola ranges).
- Whether the ticket auto-pauses if game starts while the ticket view is open (vs. only pausing on open) is unconfirmed.
- Whether cooldown persists across rounds or resets is unconfirmed.
- No `.bolt/prompt` global instructions present.