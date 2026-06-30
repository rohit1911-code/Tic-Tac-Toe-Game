# Neo Tic-Tac-Toe

A modern, responsive Tic-Tac-Toe web application featuring an unbeatable Minimax AI, glassmorphism design, scores persistence, match history, and synthesized audio effects.

## Features

- **Player vs Player (PvP)**: Classic local multiplayer mode.
- **Player vs Computer (PvC)**: Challenge the computer with three difficulty settings:
  - **Easy**: 100% random moves.
  - **Medium**: Hybrid AI making smart blocks and 60% optimal moves.
  - **Hard**: Absolute unbeatable Minimax AI.
- **Synthesized Sound Effects**: Built dynamically using the browser's native **Web Audio API** (no asset loading failures, supports offline play).
- **Themes**: Cycle through multiple premium glassmorphism layouts:
  - **Dark Nebula**: Sleek dark space style with neon cyan & magenta glows.
  - **Sunset Glow**: Warm bronze glass with coral & gold accents.
  - **Emerald Forest**: Deep green glass with mint & emerald overlays.
- **Scoreboard**: Persistent scoreboard showing Player X, Draws, and Player O/Computer.
- **Match History**: Persistent match log stored in the browser's `localStorage` showing the last 15 outcomes with relative timestamps.

## Modular Codebase Structure

The application is structured using modern ES6 JavaScript modules:

```text
├── index.html          # Main HTML5 layout and modal overlays
├── style.css           # Styling, themes, animations, and keyframes
├── package.json        # Manifest for local development
├── README.md           # Documentation
└── js/
    ├── main.js         # Entry point and game-loop orchestrator
    ├── game.js         # Core GameEngine state tracker
    ├── ai.js           # Minimax algorithm and difficulty modes
    ├── ui.js           # DOM renderer and event-listener manager
    ├── storage.js      # LocalStorage reading/writing wrapper
    └── sounds.js       # Web Audio API synthesizer for sound effects
```

## How to Run the Project

Because the application uses modern JavaScript **ES Modules** (`import` / `export`), opening `index.html` directly as a local file (e.g., `file:///C:/index.html`) in a browser will be blocked by default browser security policies (CORS).

To run the application, you need to serve the files using a local web server:

### Option 1: VS Code Live Server (Recommended)
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension by Ritwick Dey.
3. Click the **"Go Live"** button at the bottom-right corner of VS Code.
4. Your browser will automatically open `http://127.0.0.1:5500/`.

### Option 2: Python Simple Server
If you have Python installed, open your command prompt, navigate to the folder, and run:
- **Python 3.x**: `python -m http.server 8000`
- Open your browser and navigate to `http://localhost:8000`.

### Option 3: Node.js (Vite)
If you have Node.js and npm installed, run the following commands in the project directory:
1. `npm install` (Installs Vite)
2. `npm run dev` (Starts the local development server)
3. Open the link printed in the terminal (usually `http://localhost:5173/`).
