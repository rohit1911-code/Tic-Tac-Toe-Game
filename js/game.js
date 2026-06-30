/**
 * game.js
 * Manages the core game state, score tracking, win/draw detection, and round transitions.
 */

import { StorageManager } from './storage.js';

export const WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
];

export class GameEngine {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X'; // Player X always goes first
        this.gameActive = true;
        this.mode = 'pvp'; // 'pvp' or 'pvc'
        this.difficulty = 'hard'; // 'easy', 'medium', 'hard'
        
        // Load scores from localStorage
        this.scores = StorageManager.getScores();
    }

    /**
     * Resets the board for a new round while keeping scores
     */
    resetRound() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;
    }

    /**
     * Resets the entire score counters and persists to storage
     */
    resetScores() {
        this.scores = StorageManager.resetScores();
        return this.scores;
    }

    /**
     * Attempts to place a marker at index
     * @param {number} index - grid index 0-8
     * @returns {object|null} - Details of the move, or null if invalid
     */
    makeMove(index) {
        if (!this.gameActive || this.board[index] !== null) {
            return null; // Move invalid
        }

        // Apply cell marker
        this.board[index] = this.currentPlayer;
        
        // Check for winner
        const winCombo = this.checkWin();
        
        if (winCombo) {
            this.gameActive = false;
            const winner = this.currentPlayer;
            
            // Increment score
            if (winner === 'X') {
                this.scores.x++;
            } else {
                this.scores.o++;
            }
            StorageManager.setScores(this.scores);
            StorageManager.addMatchToHistory(winner, this.mode, this.mode === 'pvc' ? this.difficulty : null);

            return {
                status: 'win',
                winner,
                combination: winCombo,
                board: [...this.board]
            };
        }

        // Check for draw
        if (this.isBoardFull()) {
            this.gameActive = false;
            this.scores.draws++;
            StorageManager.setScores(this.scores);
            StorageManager.addMatchToHistory(null, this.mode, this.mode === 'pvc' ? this.difficulty : null);

            return {
                status: 'draw',
                winner: null,
                board: [...this.board]
            };
        }

        // Alternate turn
        const previousPlayer = this.currentPlayer;
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';

        return {
            status: 'continue',
            previousPlayer,
            currentPlayer: this.currentPlayer,
            board: [...this.board]
        };
    }

    /**
     * Scans for matching win combination
     * @returns {Array<number>|null} - Array of winning indexes or null
     */
    checkWin() {
        for (const combo of WINNING_COMBOS) {
            const [a, b, c] = combo;
            if (
                this.board[a] !== null &&
                this.board[a] === this.board[b] &&
                this.board[a] === this.board[c]
            ) {
                return combo;
            }
        }
        return null;
    }

    /**
     * Checks if all cells are filled
     * @returns {boolean}
     */
    isBoardFull() {
        return this.board.every(cell => cell !== null);
    }

    setMode(mode) {
        if (mode === 'pvp' || mode === 'pvc') {
            this.mode = mode;
        }
    }

    setDifficulty(difficulty) {
        if (['easy', 'medium', 'hard'].includes(difficulty)) {
            this.difficulty = difficulty;
        }
    }
}
