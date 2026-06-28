// app.js — TaskManager (quality-improved)
// Fixes: Storage module usage, event delegation, validation,
// toast feedback, confirm dialogs, full edit modal, a11y, keyboard shortcut.

class TaskManager {
    constructor() {
        // Fix #1: Use Storage.load() — no direct localStorage access here
        this.tasks         = Storage.load();
        this.currentFilter = 'all';
        this.searchTerm    = '';
        this._editingId    = null;
        this.init();
    }

    init() {
        this._applyTheme();   // Fix #11: separated from renderTasks
        this.renderTasks();
        this.setupEventListeners();
    }

    // ── Core CRUD ─────────────────────────────────────────

    addTask(text) {
        const trimmed = text.trim();
        if (!trimmed) return;

        // Fix #8: enforce max length
        if (trimmed.length > 200) {
            this._showToast('Task text is too long (max 200 characters).', 'warn');
            return;
        }

        const task = {
            id:        Utils.generateId(), // Fix #3: use Utils.generateId()
            text:      trimmed,
            completed: false,
            createdAt: new Date().toISOString(),
            priority:  document.getElementById('priority').value || 'medium',
            dueDate:   document.getElementById('dueDate').value  || null
        };

        this.tasks.push(task);
        this._saveTasks();
        this.renderTasks();
        this._showToast('Task added ✓');
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this._saveTasks();
        this.renderTasks();
        this._showToast('Task deleted.');
    }

    toggleComplete(id) {
        this.tasks = this.tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        this._saveTasks();
        this.renderTasks();
    }

    // ── Edit Task (modal — full edit: text, priority, due date) ──────
    // Fix #9: now opens a modal letting user change all fields

    _openEditModal(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this._editingId = id;

        const modal    = document.getElementById('editModal');
        const textEl   = document.getElementById('editText');
        const dateEl   = document.getElementById('editDueDate');
        const prioEl   = document.getElementById('editPriority');

        textEl.value  = task.text;
        dateEl.value  = task.dueDate || '';
        prioEl.value  = task.priority;

        modal.removeAttribute('hidden');
        textEl.focus();
        textEl.select();
    }

    _closeEditModal() {
        document.getElementById('editModal').setAttribute('hidden', '');
        this._editingId = null;
    }

    _saveEditModal() {
        if (this._editingId === null) return;

        const newText = document.getElementById('editText').value.trim();
        if (!newText) {
            this._showToast('Task text cannot be empty.', 'warn');
            return;
        }
        if (newText.length > 200) {
            this._showToast('Task text is too long (max 200 characters).', 'warn');
            return;
        }

        const newDate = document.getElementById('editDueDate').value || null;
        const newPrio = document.getElementById('editPriority').value;

        this.tasks = this.tasks.map(t =>
            t.id === this._editingId
                ? { ...t, text: newText, dueDate: newDate, priority: newPrio }
                : t
        );

        this._saveTasks();
        this._closeEditModal();
        this.renderTasks();
        this._showToast('Task updated ✓');
    }

    // ── Save (uses Storage module) ─────────────────────────
    // Fix #2: delegate to Storage.save — no direct localStorage calls

    _saveTasks() {
        Storage.save(this.tasks);
    }

    // ── Theme ─────────────────────────────────────────────
    // Fix #11: renamed from loadTasks() — only handles theme

    _applyTheme() {
        const savedTheme = Storage.loadTheme();
        document.documentElement.setAttribute('data-theme', savedTheme);
        document.getElementById('themeToggle').textContent =
            savedTheme === 'dark' ? '☀️' : '🌙';
    }

    // ── Filter + Search ────────────────────────────────────

    getFilteredTasks() {
        let list;

        switch (this.currentFilter) {
            case 'active':
                list = this.tasks.filter(task => !task.completed);
                break;
            case 'completed':
                list = this.tasks.filter(task => task.completed);
                break;
            default:
                list = this.tasks;
        }

        if (this.searchTerm) {
            const q = this.searchTerm.toLowerCase();
            list = list.filter(task => task.text.toLowerCase().includes(q));
        }

        return list;
    }

    // ── Render ─────────────────────────────────────────────
    // Fix #4: NO inline onclick/onchange — event delegation handles all actions

    renderTasks() {
        const taskList      = document.getElementById('taskList');
        const filteredTasks = this.getFilteredTasks();
        const today         = new Date().toISOString().slice(0, 10);

        taskList.innerHTML = filteredTasks.map(task => {
            const isOverdue    = !task.completed && task.dueDate && task.dueDate < today;
            const dueTodayFlag = !task.completed && task.dueDate === today;

            let dateLabel = '';
            if (task.dueDate) {
                const d         = new Date(task.dueDate + 'T00:00:00');
                const formatted = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                if (isOverdue)         dateLabel = `⚠️ Overdue · ${formatted}`;
                else if (dueTodayFlag) dateLabel = `📅 Due Today`;
                else                   dateLabel = `📅 ${formatted}`;
            }

            // data-action attributes used by event delegation — no inline handlers
            return `
            <li class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}"
                data-id="${task.id}"
                draggable="true">

                <span class="drag-handle" title="Drag to reorder">⠿</span>

                <input
                    type="checkbox"
                    ${task.completed ? 'checked' : ''}
                    data-action="toggle"
                    aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}"
                >

                <div class="task-body">
                    <span class="task-text">${Utils.escapeHtml(task.text)}</span>
                    ${dateLabel ? `<span class="task-due ${isOverdue ? 'overdue' : ''}">${dateLabel}</span>` : ''}
                </div>

                <span class="priority-badge ${UI.badgeClass(task.priority)}">
                    ${UI.badgeLabel(task.priority)}
                </span>

                <button
                    class="edit-btn"
                    data-action="edit"
                    title="Edit task"
                    aria-label="Edit task"
                >✏️</button>

                <button
                    class="delete-btn"
                    data-action="delete"
                    title="Delete task"
                    aria-label="Delete task"
                >✕</button>
            </li>`;
        }).join('');

        UI.toggleEmpty(filteredTasks.length);
        this._enableDragDrop();
        this.updateStats();
    }

    updateStats() {
        const total     = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const active    = total - completed;

        document.getElementById('totalTasks').textContent     = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('activeTasks').textContent    = active;

        UI.updateProgress(this.tasks);
        UI.updateAnalytics(this.tasks);
    }

    // ── Clear Completed ────────────────────────────────────
    // Fix #7: requires confirmation before executing

    clearCompleted() {
        const count = this.tasks.filter(t => t.completed).length;
        if (count === 0) {
            this._showToast('No completed tasks to clear.');
            return;
        }
        if (!confirm(`Remove ${count} completed task${count > 1 ? 's' : ''}? This cannot be undone.`)) return;

        this.tasks = this.tasks.filter(t => !t.completed);
        this._saveTasks();
        this.renderTasks();
        this._showToast(`Cleared ${count} completed task${count > 1 ? 's' : ''}.`);
    }

    // ── Theme Toggle ───────────────────────────────────────

    toggleTheme() {
        const html = document.documentElement;
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        document.getElementById('themeToggle').textContent = next === 'dark' ? '☀️' : '🌙';
        Storage.saveTheme(next);
    }

    // ── Backup / Restore ───────────────────────────────────

    backup() {
        const json = JSON.stringify(this.tasks, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `tasks-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this._showToast('Backup downloaded 💾');
    }

    // Fix #5 + #7: validates shape of each task & requires confirmation before overwrite
    restore(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Fix #7: confirm before overwriting current tasks
        if (this.tasks.length > 0) {
            if (!confirm('Restoring will replace all current tasks. Continue?')) {
                event.target.value = '';
                return;
            }
        }

        const reader = new FileReader();
        reader.onload = e => {
            try {
                const data = JSON.parse(e.target.result);
                if (!Array.isArray(data)) throw new Error('Root must be an array.');

                // Fix #5: validate each task has required fields
                const isValid = data.every(item =>
                    item && typeof item === 'object' &&
                    typeof item.id        !== 'undefined' &&
                    typeof item.text      === 'string'    &&
                    typeof item.completed === 'boolean'
                );
                if (!isValid) throw new Error('One or more tasks have invalid structure.');

                this.tasks = data;
                this._saveTasks();
                this.renderTasks();
                this._showToast(`Restored ${data.length} task${data.length !== 1 ? 's' : ''} ✓`);
            } catch (err) {
                alert(`Restore failed: ${err.message}\n\nPlease use a valid Task Manager backup file.`);
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // allow re-selecting same file
    }

    // ── Toast Notification ─────────────────────────────────
    // Fix #6: visual feedback for all key user actions

    _showToast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add('show');

        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    // ── Drag & Drop ────────────────────────────────────────

    _enableDragDrop() {
        const list = document.getElementById('taskList');
        let dragged = null;

        list.querySelectorAll('.task-item').forEach(item => {

            item.addEventListener('dragstart', e => {
                dragged = item;
                setTimeout(() => item.classList.add('dragging'), 0);
                e.dataTransfer.effectAllowed = 'move';
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
                list.querySelectorAll('.task-item').forEach(i => i.classList.remove('drag-over'));

                // Sync DOM order back to tasks array
                const newOrder = [...list.querySelectorAll('.task-item')]
                    .map(li => Number(li.dataset.id));
                this.tasks = newOrder
                    .map(id => this.tasks.find(t => t.id === id))
                    .filter(Boolean);
                this._saveTasks();
                this.updateStats();
                dragged = null;
            });

            item.addEventListener('dragover', e => {
                e.preventDefault();
                if (!dragged || dragged === item) return;
                list.querySelectorAll('.task-item').forEach(i => i.classList.remove('drag-over'));
                item.classList.add('drag-over');

                const rect  = item.getBoundingClientRect();
                const after = e.clientY > rect.top + rect.height / 2;
                after ? item.after(dragged) : item.before(dragged);
            });

            item.addEventListener('dragleave', () => {
                item.classList.remove('drag-over');
            });

            item.addEventListener('drop', e => {
                e.preventDefault();
                item.classList.remove('drag-over');
            });
        });
    }

    // ── Event Listeners ────────────────────────────────────

    setupEventListeners() {

        // Form submit — add task
        document.getElementById('taskForm')
            .addEventListener('submit', e => {
                e.preventDefault();
                const input = document.getElementById('taskInput');
                if (input.value.trim()) {
                    this.addTask(input.value);
                    e.target.reset();
                }
            });

        // Fix #4: Event delegation for task list (edit & delete via click; toggle via change)
        // NOTE: checkbox toggle is handled ONLY in the 'change' listener below.
        // Handling it in 'click' too would cause toggleComplete() to fire twice
        // (click → fires change → double-toggle), cancelling the action.
        document.getElementById('taskList')
            .addEventListener('click', e => {
                const li = e.target.closest('[data-id]');
                if (!li) return;
                const id     = Number(li.dataset.id);
                const action = e.target.dataset.action;

                if (!action || action === 'toggle') return; // toggle handled by 'change'
                if (action === 'edit')   this._openEditModal(id);
                if (action === 'delete') this.deleteTask(id);
            });

        // Checkbox toggle — use 'change' event so keyboard space-bar also works
        document.getElementById('taskList')
            .addEventListener('change', e => {
                if (e.target.dataset.action !== 'toggle') return;
                const li = e.target.closest('[data-id]');
                if (!li) return;
                this.toggleComplete(Number(li.dataset.id));
            });

        // Edit modal — save
        document.getElementById('editSaveBtn')
            .addEventListener('click', () => this._saveEditModal());

        // Edit modal — cancel
        document.getElementById('editCancelBtn')
            .addEventListener('click', () => this._closeEditModal());

        // Edit modal — close on overlay click
        document.getElementById('editModal')
            .addEventListener('click', e => {
                if (e.target === e.currentTarget) this._closeEditModal();
            });

        // Search
        document.getElementById('searchInput')
            .addEventListener('input', e => {
                this.searchTerm = e.target.value;
                this.renderTasks();
            });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn')
                    .forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.renderTasks();
            });
        });

        // Clear completed
        document.getElementById('clearCompleted')
            .addEventListener('click', () => this.clearCompleted());

        // Theme toggle
        document.getElementById('themeToggle')
            .addEventListener('click', () => this.toggleTheme());

        // Backup
        document.getElementById('backupBtn')
            .addEventListener('click', () => this.backup());

        // Restore
        document.getElementById('restoreBtn')
            .addEventListener('click', () =>
                document.getElementById('restoreInput').click()
            );

        document.getElementById('restoreInput')
            .addEventListener('change', e => this.restore(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', e => {
            // Fix #16: was Ctrl+N (browser conflict) → now Ctrl+Shift+A
            if (e.ctrlKey && e.shiftKey && e.key === 'A') {
                e.preventDefault();
                document.getElementById('taskInput').focus();
            }
            // Escape closes edit modal
            if (e.key === 'Escape' && this._editingId !== null) {
                this._closeEditModal();
            }
            // Enter confirms edit modal
            if (e.key === 'Enter' && this._editingId !== null &&
                document.activeElement.id !== 'editText') {
                this._saveEditModal();
            }
        });
    }
}

// Initialize
const taskManager = new TaskManager();