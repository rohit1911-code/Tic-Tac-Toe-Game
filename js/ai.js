/**
 * ai.js
 * Implements Tic-Tac-Toe computer logic using the Minimax algorithm.
 * Provides Easy, Medium, and Hard difficulty modes.
 */

// Winning combinations in Tic-Tac-Toe
const WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6]             // diagonals
];

/**
 * Checks if a specific symbol has won on a given board
 * @param {Array} board - 9-element array representing the board
 * @param {string} symbol - 'X' or 'O'
 * @returns {boolean}
 */
function checkWinningSymbol(board, symbol) {
    return WINNING_COMBOS.some(combo => 
        combo.every(index => board[index] === symbol)
    );
}

/**
 * Checks if the board is full (no null/empty cells)
 * @param {Array} board 
 * @returns {boolean}
 */
function isBoardFull(board) {
    return board.every(cell => cell !== null && cell !== '');
}

/**
 * Core Minimax recursive function
 * @param {Array} board - current board state
 * @param {number} depth - recursion depth
 * @param {boolean} isMaximizing - true if computer's turn ('O'), false if human's turn ('X')
 * @returns {number} Score computed for the move path
 */
function minimax(board, depth, isMaximizing) {
    // Terminal states evaluation
    if (checkWinningSymbol(board, 'O')) {
        return 10 - depth; // Computer wins (prefer earlier wins)
    }
    if (checkWinningSymbol(board, 'X')) {
        return depth - 10; // Human wins (prefer delaying human wins)
    }
    if (isBoardFull(board)) {
        return 0; // Draw
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null || board[i] === '') {
                board[i] = 'O'; // Make move
                const score = minimax(board, depth + 1, false);
                board[i] = null; // Undo move
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null || board[i] === '') {
                board[i] = 'X'; // Make move
                const score = minimax(board, depth + 1, true);
                board[i] = null; // Undo move
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

/**
 * Calculates the absolute best move using Minimax
 * @param {Array} board - current board array
 * @returns {number} best cell index (0-8)
 */
function getBestMove(board) {
    let bestScore = -Infinity;
    let bestMoves = [];

    for (let i = 0; i < 9; i++) {
        if (board[i] === null || board[i] === '') {
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = null;

            if (score > bestScore) {
                bestScore = score;
                bestMoves = [i];
            } else if (score === bestScore) {
                bestMoves.push(i);
            }
        }
    }

    // Return a random choice among equal-scoring best moves
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

/**
 * Gets all currently empty index positions
 * @param {Array} board 
 * @returns {Array<number>}
 */
function getAvailableMoves(board) {
    const moves = [];
    for (let i = 0; i < 9; i++) {
        if (board[i] === null || board[i] === '') {
            moves.push(i);
        }
    }
    return moves;
}

/**
 * Public function to compute the computer's move based on difficulty settings
 * @param {Array} board - board represented by array of length 9
 * @param {string} difficulty - 'easy', 'medium', or 'hard'
 * @returns {number} grid index (0 to 8) to make the move
 */
export function getComputerMove(board, difficulty) {
    const availableMoves = getAvailableMoves(board);
    if (availableMoves.length === 0) return -1;

    switch (difficulty) {
        case 'easy':
            // Easy Mode: 100% random moves
            return availableMoves[Math.floor(Math.random() * availableMoves.length)];

        case 'medium':
            // Medium Mode: 60% chance of making the best move, 40% chance of making a random move
            if (Math.random() < 0.6) {
                return getBestMove(board);
            } else {
                return availableMoves[Math.floor(Math.random() * availableMoves.length)];
            }

        case 'hard':
        default:
            // Hard Mode: 100% unbeatable minimax choice
            return getBestMove(board);
    }
}
