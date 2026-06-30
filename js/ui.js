/**
 * ui.js
 * Manages all DOM rendering, event listeners, animation triggers,
 * theme applications, and relative-time calculations.
 */

import { StorageManager } from './storage.js';
import { Sounds } from './sounds.js';

// Themes list
const THEMES = ['dark-nebula', 'sunset-glow', 'emerald-forest'];

export class TicTacToeUI {
    constructor(gameEngine, onMoveRequest, onRestartRequest, onClearHistoryRequest) {
        this.game = gameEngine;
        this.onMoveRequest = onMoveRequest;
        this.onRestartRequest = onRestartRequest;
        this.onClearHistoryRequest = onClearHistoryRequest;

        // Keep track of grid locks (e.g. while AI is "thinking")
        this.gridLocked = false;

        this.cacheDOMElements();
        this.bindEvents();
        this.initializeUIState();
    }

    cacheDOMElements() {
        // App elements
        this.html = document.documentElement;
        this.themeBtn = document.getElementById('theme-btn');
        this.soundBtn = document.getElementById('sound-btn');
        this.soundIcon = this.soundBtn.querySelector('i');

        // Mode and setup selection
        this.modePvP = document.getElementById('mode-pvp');
        this.modePvC = document.getElementById('mode-pvc');
        this.difficultyWrapper = document.getElementById('difficulty-wrapper');
        this.difficultySelect = document.getElementById('difficulty-select');

        // Scoreboard
        this.scoreCardX = document.getElementById('score-card-x');
        this.scoreCardO = document.getElementById('score-card-o');
        this.scoreX = document.getElementById('score-x');
        this.scoreO = document.getElementById('score-o');
        this.scoreDraws = document.getElementById('score-draws');
        this.labelO = document.getElementById('label-o');

        // Board elements
        this.turnText = document.getElementById('turn-text');
        this.gridCells = document.querySelectorAll('.grid-cell');
        this.restartBtn = document.getElementById('restart-btn');

        // History elements
        this.historyContainer = document.getElementById('history-container');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');

        // Modal Overlay elements
        this.modal = document.getElementById('result-modal');
        this.modalIconContainer = document.getElementById('modal-icon-container');
        this.modalTitle = document.getElementById('modal-title');
        this.modalMessage = document.getElementById('modal-message');
        this.modalCloseBtn = document.getElementById('modal-close-btn');
    }

    bindEvents() {
        // Grid cell clicks
        this.gridCells.forEach(cell => {
            cell.addEventListener('click', () => {
                const index = parseInt(cell.getAttribute('data-index'));
                this.handleCellClick(index);
            });
        });

        // Mode toggling
        this.modePvP.addEventListener('click', () => this.switchMode('pvp'));
        this.modePvC.addEventListener('click', () => this.switchMode('pvc'));

        // Difficulty selection
        this.difficultySelect.addEventListener('change', (e) => {
            this.game.setDifficulty(e.target.value);
            Sounds.playClickX();
        });

        // Main controls
        this.restartBtn.addEventListener('click', () => {
            Sounds.playRestart();
            this.onRestartRequest();
        });

        this.clearHistoryBtn.addEventListener('click', () => {
            Sounds.playDraw();
            this.onClearHistoryRequest();
        });

        // Theme and Audio controls
        this.themeBtn.addEventListener('click', () => this.cycleThemes());
        this.soundBtn.addEventListener('click', () => this.toggleSoundMute());

        // Result Modal CTA
        this.modalCloseBtn.addEventListener('click', () => {
            this.closeResultModal();
            this.onRestartRequest();
        });
    }

    initializeUIState() {
        // Apply stored theme
        const storedTheme = StorageManager.getTheme();
        this.html.setAttribute('data-theme', storedTheme);

        // Apply audio setting
        const isMuted = StorageManager.isMuted();
        this.updateSoundIcon(isMuted);

        // Score numbers
        this.updateScoreboardDisplay();

        // Match history list load
        this.renderHistory();

        // Set difficulty select initial value
        this.difficultySelect.value = this.game.difficulty;
    }

    /**
     * Cycles through the available visual themes
     */
    cycleThemes() {
        const currentTheme = this.html.getAttribute('data-theme') || 'dark-nebula';
        let currentIndex = THEMES.indexOf(currentTheme);
        let nextIndex = (currentIndex + 1) % THEMES.length;
        const nextTheme = THEMES[nextIndex];

        this.html.setAttribute('data-theme', nextTheme);
        StorageManager.setTheme(nextTheme);

        // Play feedback sound
        Sounds.playClickO();
    }

    /**
     * Toggles sound preferences and sets states
     */
    toggleSoundMute() {
        const isMutedNow = Sounds.toggleMute();
        this.updateSoundIcon(isMutedNow);

        if (!isMutedNow) {
            // Play quick chime to confirm audio is active
            Sounds.playClickX();
        }
    }

    updateSoundIcon(isMuted) {
        if (isMuted) {
            this.soundIcon.className = 'fa-solid fa-volume-xmark';
            this.soundBtn.classList.add('muted');
        } else {
            this.soundIcon.className = 'fa-solid fa-volume-high';
            this.soundBtn.classList.remove('muted');
        }
    }

    /**
     * Toggles mode settings PvP/PvC
     */
    switchMode(mode) {
        if (mode === this.game.mode) return;

        Sounds.playRestart();
        
        // Update Game Engine state
        this.game.setMode(mode);
        this.game.resetRound();

        if (mode === 'pvp') {
            this.modePvP.classList.add('active');
            this.modePvC.classList.remove('active');
            this.difficultyWrapper.classList.add('hidden');
            this.labelO.textContent = 'Player O';
        } else {
            this.modePvC.classList.add('active');
            this.modePvP.classList.remove('active');
            this.difficultyWrapper.classList.remove('hidden');
            this.labelO.textContent = 'Computer';
        }

        // Apply UI updates
        this.updateActivePlayerCard();
        this.updateTurnIndicator();
        this.clearBoardGrid();
    }

    /**
     * Locks or unlocks the game grid
     */
    setGridLock(lock) {
        this.gridLocked = lock;
    }

    handleCellClick(index) {
        if (this.gridLocked || !this.game.gameActive) return;

        // Request game engine to try making a move
        this.onMoveRequest(index);
    }

    /**
     * Renders cell markings on the grid, plays turn SFX
     */
    renderMove(index, symbol) {
        const cell = this.gridCells[index];
        cell.classList.add(symbol.toLowerCase());
        cell.disabled = true;

        if (symbol === 'X') {
            Sounds.playClickX();
        } else {
            Sounds.playClickO();
        }
    }

    /**
     * Updates active player highlights on scoreboard cards
     */
    updateActivePlayerCard() {
        if (!this.game.gameActive) {
            this.scoreCardX.classList.remove('active');
            this.scoreCardO.classList.remove('active');
            return;
        }

        if (this.game.currentPlayer === 'X') {
            this.scoreCardX.classList.add('active');
            this.scoreCardO.classList.remove('active');
        } else {
            this.scoreCardO.classList.add('active');
            this.scoreCardX.classList.remove('active');
        }
    }

    /**
     * Updates the status bar tracking whose turn is next
     */
    updateTurnIndicator() {
        if (!this.game.gameActive) {
            this.turnText.innerHTML = `Game Over`;
            return;
        }

        if (this.game.currentPlayer === 'X') {
            this.turnText.innerHTML = `Player <strong class="marker-x">X</strong>'s Turn`;
        } else {
            if (this.game.mode === 'pvc') {
                this.turnText.innerHTML = `Computer <strong class="marker-o">O</strong> is thinking...`;
            } else {
                this.turnText.innerHTML = `Player <strong class="marker-o">O</strong>'s Turn`;
            }
        }
    }

    /**
     * Updates scores shown in UI
     */
    updateScoreboardDisplay() {
        this.scoreX.textContent = this.game.scores.x;
        this.scoreO.textContent = this.game.scores.o;
        this.scoreDraws.textContent = this.game.scores.draws;
    }

    /**
     * Colors winning line cells
     */
    highlightWinningCells(combo) {
        combo.forEach(index => {
            this.gridCells[index].classList.add('win-cell');
        });
    }

    /**
     * Clear and unlock all grid board buttons
     */
    clearBoardGrid() {
        this.gridCells.forEach(cell => {
            cell.className = 'grid-cell';
            cell.disabled = false;
        });
        this.updateTurnIndicator();
        this.updateActivePlayerCard();
    }

    /**
     * Displays modal popup announcing round results
     */
    showResultModal(status, winner) {
        // Setup popup specifics
        if (status === 'win') {
            Sounds.playWin();
            this.modalIconContainer.innerHTML = `<i class="fa-solid fa-trophy modal-icon trophy-icon"></i>`;
            this.modalTitle.textContent = `Winner!`;
            
            if (this.game.mode === 'pvp') {
                this.modalMessage.innerHTML = `Player <strong class="marker-${winner.toLowerCase()}">${winner}</strong> wins the round!`;
            } else {
                if (winner === 'X') {
                    this.modalMessage.innerHTML = `Outstanding! You defeated the Computer!`;
                } else {
                    this.modalMessage.innerHTML = `Computer has claimed victory this round.`;
                }
            }
        } else {
            Sounds.playDraw();
            this.modalIconContainer.innerHTML = `<i class="fa-solid fa-handshake modal-icon marker-draw"></i>`;
            this.modalTitle.textContent = `Draw Match`;
            this.modalMessage.textContent = `Both players fought to a perfect standstill!`;
        }

        // Display Modal
        this.modal.classList.remove('hidden');
    }

    closeResultModal() {
        this.modal.classList.add('hidden');
    }

    /**
     * Generates list markup for match history
     */
    renderHistory() {
        const history = StorageManager.getHistory();
        this.historyContainer.innerHTML = '';

        if (history.length === 0) {
            this.historyContainer.innerHTML = `
                <div class="empty-history-msg">
                    <i class="fa-regular fa-folder-open"></i>
                    <p>No matches played yet.</p>
                </div>
            `;
            return;
        }

        history.forEach(match => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';

            // Left side metadata
            let outcomeText = '';
            let outcomeClass = '';

            if (match.result === 'draw') {
                outcomeText = 'Draw Match';
                outcomeClass = 'draw-result';
            } else {
                const winnerSymbol = match.winner;
                if (match.mode === 'pvp') {
                    outcomeText = `Player ${winnerSymbol} Won`;
                    outcomeClass = winnerSymbol === 'X' ? 'win-x' : 'win-o';
                } else {
                    outcomeText = winnerSymbol === 'X' ? 'Player Win' : 'Computer Win';
                    outcomeClass = winnerSymbol === 'X' ? 'win-x' : 'win-o';
                }
            }

            const modeLabel = match.mode === 'pvp' ? 'Player vs Player' : `vs Computer (${match.difficulty})`;
            const relativeTimeStr = this.getRelativeTime(match.time);

            const leftDiv = document.createElement('div');
            leftDiv.className = 'history-item-left';
            leftDiv.innerHTML = `
                <div class="history-outcome ${outcomeClass}">${outcomeText}</div>
                <div class="history-meta">${modeLabel} &middot; ${relativeTimeStr}</div>
            `;

            // Right side badge/symbol
            const rightDiv = document.createElement('div');
            rightDiv.className = 'history-item-right';
            if (match.result === 'draw') {
                rightDiv.innerHTML = `<i class="fa-solid fa-handshake"></i>`;
            } else {
                rightDiv.innerHTML = `<span class="symbol-marker marker-${match.winner.toLowerCase()}">${match.winner}</span>`;
            }

            historyItem.appendChild(leftDiv);
            historyItem.appendChild(rightDiv);
            this.historyContainer.appendChild(historyItem);
        });
    }

    /**
     * Simple relative timestamp calculator
     */
    getRelativeTime(timestamp) {
        const diffMs = Date.now() - timestamp;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHour = Math.floor(diffMin / 60);

        if (diffSec < 10) {
            return 'Just now';
        }
        if (diffSec < 60) {
            return `${diffSec}s ago`;
        }
        if (diffMin < 60) {
            return `${diffMin}m ago`;
        }
        if (diffHour < 24) {
            return `${diffHour}h ago`;
        }
        return new Date(timestamp).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric'
        });
    }
}
