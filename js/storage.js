// storage.js — localStorage helpers
const Storage = {
    KEY: 'tasks',

    save(tasks) {
        localStorage.setItem(this.KEY, JSON.stringify(tasks));
    },

    load() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch {
            return [];
        }
    },

    saveTheme(theme) {
        localStorage.setItem('tm_theme', theme);
    },

    loadTheme() {
        return localStorage.getItem('tm_theme') || 'light';
    }
};