/**
 * main.js
 * Application entry point. Ties the UI, AI logic, game states, and localStorage together.
 */

import { GameEngine } from './game.js';
import { getComputerMove } from './ai.js';
import { StorageManager } from './storage.js';
import { TicTacToeUI } from './ui.js';

let game;
let ui;

/**
 * Executes a move in the game engine and processes the outcome
 * @param {number} index - Index of the board cell clicked (0-8)
 */
function handleMoveRequest(index) {
    const result = game.makeMove(index);
    if (!result) return; // Invalid move, ignore

    const symbol = game.board[index]; // 'X' or 'O'
    ui.renderMove(index, symbol);

    processGameResult(result);
}

/**
 * Analyzes the returned move result and updates UI/initiates AI accordingly
 */
function processGameResult(result) {
    if (result.status === 'win') {
        ui.setGridLock(true);
        ui.highlightWinningCells(result.combination);
        ui.updateActivePlayerCard();
        ui.updateTurnIndicator();
        ui.updateScoreboardDisplay();
        ui.renderHistory();
        
        // Show victory modal after a small visual delay for animation satisfaction
        setTimeout(() => {
            ui.showResultModal('win', result.winner);
        }, 650);

    } else if (result.status === 'draw') {
        ui.setGridLock(true);
        ui.updateActivePlayerCard();
        ui.updateTurnIndicator();
        ui.updateScoreboardDisplay();
        ui.renderHistory();

        // Show draw modal after a small delay
        setTimeout(() => {
            ui.showResultModal('draw', null);
        }, 650);

    } else if (result.status === 'continue') {
        ui.updateActivePlayerCard();
        ui.updateTurnIndicator();

        // If Mode is vs Computer and it is Computer's Turn
        if (game.mode === 'pvc' && game.currentPlayer === 'O') {
            triggerComputerTurn();
        }
    }
}

/**
 * Simulates computer thinking and triggers the AI logic
 */
function triggerComputerTurn() {
    ui.setGridLock(true);

    // Dynamic delay based on chosen difficulty to make it feel natural
    let thinkingDelay = 600;
    if (game.difficulty === 'easy') thinkingDelay = 400;
    if (game.difficulty === 'medium') thinkingDelay = 700;

    setTimeout(() => {
        if (!game.gameActive) return; // Guard in case reset clicked during delay

        const compMove = getComputerMove(game.board, game.difficulty);
        if (compMove !== -1) {
            const result = game.makeMove(compMove);
            if (result) {
                ui.renderMove(compMove, 'O');
                processGameResult(result);
                
                // Unlock grid if game is still running
                if (game.gameActive && game.currentPlayer === 'X') {
                    ui.setGridLock(false);
                }
            }
        }
    }, thinkingDelay);
}

/**
 * Callback when the board reset button is clicked
 */
function handleRestartRequest() {
    game.resetRound();
    ui.setGridLock(false);
    ui.clearBoardGrid();
}

/**
 * Callback when clear history is clicked
 */
function handleClearHistoryRequest() {
    if (confirm("Are you sure you want to clear your match history? This will also reset the scores.")) {
        StorageManager.clearHistory();
        game.resetScores();
        ui.updateScoreboardDisplay();
        ui.renderHistory();
        handleRestartRequest();
    }
}

// Bootstrap the app
document.addEventListener('DOMContentLoaded', () => {
    // 1. Create State Engine
    game = new GameEngine();
    
    // 2. Instantiate and mount UI Controller
    ui = new TicTacToeUI(
        game,
        handleMoveRequest,
        handleRestartRequest,
        handleClearHistoryRequest
    );
});
