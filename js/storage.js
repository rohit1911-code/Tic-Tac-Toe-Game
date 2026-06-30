/**
 * storage.js
 * Handles reading and writing preferences, scores, and match logs to localStorage.
 */

const STORAGE_KEYS = {
    THEME: 'neottt_theme',
    MUTE: 'neottt_mute',
    SCORES: 'neottt_scores',
    HISTORY: 'neottt_history'
};

export const StorageManager = {
    /**
     * Gets the saved theme or defaults to 'dark-nebula'
     * @returns {string} Theme name
     */
    getTheme() {
        return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark-nebula';
    },

    /**
     * Saves the current theme
     * @param {string} themeName 
     */
    setTheme(themeName) {
        localStorage.setItem(STORAGE_KEYS.THEME, themeName);
    },

    /**
     * Gets the audio mute state
     * @returns {boolean} True if muted
     */
    isMuted() {
        return localStorage.getItem(STORAGE_KEYS.MUTE) === 'true';
    },

    /**
     * Saves the audio mute state
     * @param {boolean} isMuted 
     */
    setMute(isMuted) {
        localStorage.setItem(STORAGE_KEYS.MUTE, isMuted ? 'true' : 'false');
    },

    /**
     * Gets the current scores. If none are stored, initializes them.
     * @returns {{x: number, o: number, draws: number}}
     */
    getScores() {
        const scores = localStorage.getItem(STORAGE_KEYS.SCORES);
        if (scores) {
            try {
                return JSON.parse(scores);
            } catch (e) {
                console.error("Failed parsing scores, resetting.", e);
            }
        }
        return { x: 0, o: 0, draws: 0 };
    },

    /**
     * Saves the scores
     * @param {{x: number, o: number, draws: number}} scores 
     */
    setScores(scores) {
        localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(scores));
    },

    /**
     * Resets score values in storage and returns empty scorecard
     * @returns {{x: number, o: number, draws: number}}
     */
    resetScores() {
        const defaultScores = { x: 0, o: 0, draws: 0 };
        this.setScores(defaultScores);
        return defaultScores;
    },

    /**
     * Gets the match history log
     * @returns {Array<{id: string, result: string, winner: string|null, mode: string, difficulty: string|null, time: number}>}
     */
    getHistory() {
        const history = localStorage.getItem(STORAGE_KEYS.HISTORY);
        if (history) {
            try {
                return JSON.parse(history);
            } catch (e) {
                console.error("Failed parsing match history, resetting.", e);
            }
        }
        return [];
    },

    /**
     * Adds a new match to history, limiting history to 15 entries
     */
    addMatchToHistory(winner, mode, difficulty = null) {
        const history = this.getHistory();
        
        let result = 'draw';
        if (winner === 'X') result = 'x-win';
        if (winner === 'O') result = 'o-win';

        const newMatch = {
            id: 'match_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
            result,
            winner, // 'X', 'O', or null
            mode, // 'pvp' or 'pvc'
            difficulty, // 'easy', 'medium', 'hard', or null
            time: Date.now()
        };

        history.unshift(newMatch);

        // Keep maximum 15 items in history to avoid cluttering UI
        if (history.length > 15) {
            history.pop();
        }

        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
        return history;
    },

    /**
     * Clears matches history
     */
    clearHistory() {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
    }
};
