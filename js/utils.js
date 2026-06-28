// utils.js — small helper functions
const Utils = {
    /**
     * Generate a unique numeric ID based on current timestamp.
     * @returns {number}
     */
    generateId() {
        return Date.now();
    },

    /**
     * Escape special HTML characters to prevent XSS.
     * Covers &, <, >, ", and ' (single-quote).
     * @param {string} str
     * @returns {string}
     */
    escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
};