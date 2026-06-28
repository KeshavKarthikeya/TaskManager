// ui.js — rendering helpers used by TaskManager

const UI = {

    /** Show/hide empty state */
    toggleEmpty(taskCount) {
        const el = document.getElementById('emptyState');
        if (el) el.style.display = taskCount === 0 ? 'block' : 'none';
    },

    /** Badge CSS class for priority */
    badgeClass(priority) {
        return { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' }[priority] || 'badge-medium';
    },

    /** Readable priority label */
    badgeLabel(priority) {
        return { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' }[priority] || 'Medium';
    },

    /** Update the progress bar */
    updateProgress(tasks) {
        const total     = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

        const bar  = document.getElementById('progressBar');
        const text = document.getElementById('progressPct');
        if (bar) {
            bar.style.width = pct + '%';
            bar.setAttribute('aria-valuenow', pct); // Fix #14: keep ARIA in sync
        }
        if (text) text.textContent = pct + '%';
    },

    /** Update the full analytics board */
    updateAnalytics(tasks) {
        const today     = new Date().toISOString().slice(0, 10);
        const total     = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const high      = tasks.filter(t => t.priority === 'high').length;
        const medium    = tasks.filter(t => t.priority === 'medium').length;
        const low       = tasks.filter(t => t.priority === 'low').length;
        const overdue   = tasks.filter(t => !t.completed && t.dueDate && t.dueDate < today).length;
        const dueToday  = tasks.filter(t => !t.completed && t.dueDate === today).length;
        const addedToday = tasks.filter(t => t.createdAt && t.createdAt.slice(0, 10) === today).length;
        const rate      = total > 0 ? Math.round((completed / total) * 100) : 0;

        this._setText('completionRate', rate + '%');
        this._setText('todayCount',     addedToday);
        this._setText('overdueCount',   overdue);
        this._setText('dueTodayCount',  dueToday);
        this._setText('highCount',      high);
        this._setText('mediumCount',    medium);
        this._setText('lowCount',       low);

        const base = total > 0 ? total : 1;
        this._setBar('highBar',   (high   / base) * 100);
        this._setBar('mediumBar', (medium / base) * 100);
        this._setBar('lowBar',    (low    / base) * 100);
    },

    _setText(id, val) {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    },

    _setBar(id, pct) {
        const el = document.getElementById(id);
        if (el) el.style.width = Math.min(pct, 100) + '%';
    }
};