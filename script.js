// Task Manager Application
class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.currentListFilter = 'all';
        this.editingTaskId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTasks();
        this.updateStats();
    }

    setupEventListeners() {
        // Add task form
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.renderTasks();
            });
        });

        // List filter
        document.getElementById('listFilter').addEventListener('change', (e) => {
            this.currentListFilter = e.target.value;
            this.renderTasks();
        });

        // Modal controls
        const modal = document.getElementById('editModal');
        document.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
        });

        document.getElementById('cancelEdit').addEventListener('click', () => {
            modal.classList.remove('active');
        });

        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEdit();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }

    addTask() {
        const taskInput = document.getElementById('taskInput');
        const taskDate = document.getElementById('taskDate');
        const taskTime = document.getElementById('taskTime');
        const taskList = document.getElementById('taskList');

        if (taskInput.value.trim() === '') return;

        const task = {
            id: Date.now(),
            text: taskInput.value.trim(),
            date: taskDate.value,
            time: taskTime.value,
            list: taskList.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();

        // Reset form
        taskInput.value = '';
        taskDate.value = '';
        taskTime.value = '';
        taskList.value = 'personal';
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.editingTaskId = id;
            document.getElementById('editTaskInput').value = task.text;
            document.getElementById('editTaskDate').value = task.date;
            document.getElementById('editTaskTime').value = task.time;
            document.getElementById('editTaskList').value = task.list;
            document.getElementById('editModal').classList.add('active');
        }
    }

    saveEdit() {
        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (task) {
            task.text = document.getElementById('editTaskInput').value.trim();
            task.date = document.getElementById('editTaskDate').value;
            task.time = document.getElementById('editTaskTime').value;
            task.list = document.getElementById('editTaskList').value;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            document.getElementById('editModal').classList.remove('active');
            this.editingTaskId = null;
        }
    }

    getFilteredTasks() {
        let filtered = this.tasks;

        // Apply status filter
        if (this.currentFilter === 'completed') {
            filtered = filtered.filter(task => task.completed);
        } else if (this.currentFilter === 'pending') {
            filtered = filtered.filter(task => !task.completed);
        }

        // Apply list filter
        if (this.currentListFilter !== 'all') {
            filtered = filtered.filter(task => task.list === this.currentListFilter);
        }

        return filtered;
    }

    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    formatTime(timeStr) {
        if (!timeStr) return '';
        const [hours, minutes] = timeStr.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    renderTasks() {
        const container = document.getElementById('tasksContainer');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No tasks found. Add one to get started! 🚀</p></div>';
            return;
        }

        container.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''} ${task.list}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    data-id="${task.id}"
                >
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        ${task.date ? `<span>📅 ${this.formatDate(task.date)}</span>` : ''}
                        ${task.time ? `<span>🕐 ${this.formatTime(task.time)}</span>` : ''}
                        <span class="task-list-badge ${task.list}">${task.list.charAt(0).toUpperCase() + task.list.slice(1)}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn btn-edit" data-id="${task.id}">Edit</button>
                    <button class="task-btn btn-delete" data-id="${task.id}">Delete</button>
                </div>
            </div>
        `).join('');

        // Attach event listeners to task items
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleComplete(parseInt(e.target.dataset.id));
            });
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.editTask(parseInt(e.target.dataset.id));
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.deleteTask(parseInt(e.target.dataset.id));
            });
        });
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('pendingCount').textContent = pending;
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});