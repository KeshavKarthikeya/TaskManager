// app.js — TaskManager with all features: CRUD, Edit, Drag & Drop, Backup/Restore

class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.searchTerm    = '';
        this.init();
    }

    init() {
        this.loadTasks();
        this.setupEventListeners();
    }

    // ── Core CRUD ─────────────────────────────────────────

    addTask(text) {
        if (!text.trim()) return;

        const task = {
            id:        Date.now(),
            text:      text.trim(),
            completed: false,
            createdAt: new Date().toISOString(),
            priority:  document.getElementById('priority').value || 'medium',
            dueDate:   document.getElementById('dueDate').value  || null
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
    }

    toggleComplete(id) {
        this.tasks = this.tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        this.saveTasks();
        this.renderTasks();
    }

    // ── Edit Task ─────────────────────────────────────────

    startEdit(id) {
        const li    = document.querySelector(`[data-id="${id}"]`);
        const task  = this.tasks.find(t => t.id === id);
        if (!li || !task) return;

        const textSpan = li.querySelector('.task-text');
        const current  = task.text;

        // Replace span with input
        const input = document.createElement('input');
        input.type      = 'text';
        input.value     = current;
        input.className = 'task-edit-input';
        textSpan.replaceWith(input);
        input.focus();
        input.select();

        const save = () => {
            const newText = input.value.trim();
            if (newText && newText !== current) {
                this.tasks = this.tasks.map(t =>
                    t.id === id ? { ...t, text: newText } : t
                );
                this.saveTasks();
            }
            this.renderTasks();
        };

        input.addEventListener('blur',    save);
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter')  { input.blur(); }
            if (e.key === 'Escape') { input.value = current; input.blur(); }
        });
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    // ── Load & Render ──────────────────────────────────────

    loadTasks() {
        const savedTheme = Storage.loadTheme();
        document.documentElement.setAttribute('data-theme', savedTheme);
        document.getElementById('themeToggle').textContent =
            savedTheme === 'dark' ? '☀️' : '🌙';
        this.renderTasks();
    }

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

            return `
            <li class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}"
                data-id="${task.id}"
                draggable="true">

                <span class="drag-handle" title="Drag to reorder">⠿</span>

                <input
                    type="checkbox"
                    ${task.completed ? 'checked' : ''}
                    onchange="taskManager.toggleComplete(${task.id})"
                    aria-label="Mark complete"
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
                    onclick="taskManager.startEdit(${task.id})"
                    title="Edit task"
                    aria-label="Edit task"
                >✏️</button>

                <button
                    class="delete-btn"
                    onclick="taskManager.deleteTask(${task.id})"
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

    clearCompleted() {
        this.tasks = this.tasks.filter(t => !t.completed);
        this.saveTasks();
        this.renderTasks();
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
        a.download = `tasks-backup-${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    restore(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            try {
                const data = JSON.parse(e.target.result);
                if (!Array.isArray(data)) throw new Error('Invalid format');
                this.tasks = data;
                this.saveTasks();
                this.renderTasks();
            } catch {
                alert('Invalid backup file. Please use a valid JSON backup.');
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // allow re-selecting same file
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
                this.saveTasks();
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
            // Ctrl+N → focus task input
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                document.getElementById('taskInput').focus();
            }
        });
    }
}

// Initialize task manager
const taskManager = new TaskManager();