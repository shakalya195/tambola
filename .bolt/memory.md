# Project memory

## Product intent & audience

- Angular app implementing a bingo/number-caller game: numbers are drawn automatically, displayed in a grid, with pause/resume and new-round controls.
- Casual player audience; single-session gameplay with round-based flow.

## Brand personality & voice

- Fun, game-show-like feel (flashing animations during calls).
- Voice should be concise and confirm what changed and what the user will see.

## Visual design & UX direction

- Number grid: grey boxes by default; once a number is called it turns red **permanently** for the round (cumulative highlighting, not just the latest call).
- New round resets the grid to grey.
- Playful interactions preferred (flashing on newly called numbers); flashing pauses when game is paused.

## Decisions, constraints & rationale

- Spacebar toggles pause/resume, synced with the Pause/Resume button (button label shows state).
- Called numbers must persist in red state — user explicitly rejected previous "only last called is red" behavior.

## Open questions & assumptions

- Assumed game is bingo-style with a standard number range; exact range/board size not confirmed.
- Pause behavior beyond stopping flashing (e.g., disabling draws) assumed consistent with the pause button.
- No explicit `.bolt/prompt` global instructions present.