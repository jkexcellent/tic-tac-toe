# PRD: Tic Tac Toe

## App Name
Tic Tac Toe

## Description
A simple, clean web-based Tic Tac Toe game. Play against another human (local hot-seat) or against a basic AI opponent. Runs on Dokku, accessible via browser at localhost:8080.

## Tech Stack
- **Frontend:** Vanilla HTML/CSS/JavaScript (single page, no framework needed)
- **Backend:** Node.js (Express) — serves static files and handles game logic for AI mode
- **Database:** None (all state is client-side)
- **Deployment:** Dokku via Dockerfile

## Features

### Must-Have
- 3×3 game board rendered in the browser
- Two-player local mode (X and O take turns on same screen)
- Single-player mode vs AI (simple minimax or random opponent)
- Visual indication of whose turn it is
- Win/draw detection with highlighted winning line
- "New Game" button to reset the board
- Mode selector: "vs Human" or "vs Computer"
- Responsive design (works on desktop and mobile)

### Nice-to-Have
- Score tracker (wins/losses/draws across games)
- Simple animations on move placement
- Dark/light theme toggle
- AI difficulty selector (easy = random, hard = minimax)

## Data Model
No persistent data. All game state lives in the browser:
- `board`: array of 9 cells (null, "X", or "O")
- `currentPlayer`: "X" or "O"
- `gameMode`: "human" or "ai"
- `scores`: { X: 0, O: 0, draws: 0 }

## API / Endpoints
- `GET /` — serves the game (static HTML/JS/CSS)
- `POST /api/move` (optional) — send board state, get AI's move back
  - Request: `{ board: [...], player: "O" }`
  - Response: `{ position: 4 }`

Alternatively, AI logic can run entirely client-side (no API needed).

## UI
Single page:
- Header: "Tic Tac Toe" title
- Mode toggle: "vs Human" | "vs Computer"
- 3×3 grid of clickable cells
- Status bar: "X's turn" / "O wins!" / "Draw!"
- Score display: X: 0 | O: 0 | Draws: 0
- "New Game" button

Clean, minimal design. Think: centered card, subtle shadows, satisfying click feedback.

## Integrations
None.

## Environment Variables
- `PORT` — provided by Dokku automatically

## Notes
- Keep it dead simple. This is a first deploy to validate the full pipeline.
- Entire app should be buildable in under an hour.
- Prioritize "it works and looks decent" over feature-richness.
