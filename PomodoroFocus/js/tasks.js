/**
 * Tasks Module - Handles all task management functionality
 * Enhanced with description, estimated time, reminder, repeat, and more
 */

document.addEventListener('DOMContentLoaded', function() {
    Tasks.init();
});

var Tasks = {
    elements: {},
    currentFilter: 'all',

    init: function() {
        this.cacheElements();
        this.setupEventListeners();
        this.renderTasks();
        this.updateTaskCounts();
        if (typeof App !== 'undefined') {
            App.updateMetrics();
        }
    },

    cacheElements: function() {
        this.elements = {
            taskList: document.getElementById('taskList'),
            taskModal: document.getElementById('taskModal'),
            taskForm: document.getElementById('taskForm'),
            modalTitle: document.getElementById('modalTitle'),
            taskId: document.getElementById('taskId'),
            taskTitle: document.getElementById('taskTitle'),
            taskDescription: document.getElementById('taskDescription'),
            taskCategory: document.getElementById('taskCategory'),
            taskPriority: document.getElementById('taskPriority'),
            taskDueDate: document.getElementById('taskDueDate'),
            taskEstTime: document.getElementById('taskEstTime'),
            taskReminder: document.getElementById('taskReminder'),
            taskRepeat: document.getElementById('taskRepeat'),
            taskNotes: document.getElementById('taskNotes'),
            addBtn: document.getElementById('addTaskBtn'),
            filterBtns: document.querySelectorAll('.filter-btn'),
            closeModal: document.querySelector('.close-modal')
        };
    },

    setupEventListeners: function() {
        if (this.elements.addBtn) {
            this.elements.addBtn.addEventListener('click', function() {
                Tasks.openModal();
            });
        }

        if (this.elements.closeModal) {
            this.elements.closeModal.addEventListener('click', function() {
                Tasks.closeModal();
            });
        }

        if (this.elements.taskModal) {
            this.elements.taskModal.addEventListener('click', function(e) {
                if (e.target === Tasks.elements.taskModal) {
                    Tasks.closeModal();
                }
            });
        }

        if (this.elements.taskForm) {
            this.elements.taskForm.addEventListener('submit', function(e) {
                e.preventDefault();
                Tasks.saveTask();
            });
        }

        if (this.elements.filterBtns) {
            var buttons = this.elements.filterBtns;
            for (var i = 0; i < buttons.length; i++) {
                buttons[i].addEventListener('click', function() {
                    var btns = Tasks.elements.filterBtns;
                    for (var j = 0; j < btns.length; j++) {
                        btns[j].classList.remove('active');
                    }
                    this.classList.add('active');
                    Tasks.currentFilter = this.getAttribute('data-filter');
                    Tasks.renderTasks();
                });
            }
        }
    },

    openModal: function(task) {
        var modal = this.elements.taskModal;
        if (!modal) return;

        if (task) {
            this.elements.modalTitle.textContent = 'Edit Task';
            this.elements.taskId.value = task.id;
            this.elements.taskTitle.value = task.title;
            this.elements.taskDescription.value = task.description || '';
            this.elements.taskCategory.value = task.category || 'Study';
            this.elements.taskPriority.value = task.priority || 'medium';
            this.elements.taskDueDate.value = task.dueDate || '';
            this.elements.taskEstTime.value = task.estTime || '';
            this.elements.taskReminder.value = task.reminder || '';
            this.elements.taskRepeat.value = task.repeatType || 'none';
            this.elements.taskNotes.value = task.notes || '';
        } else {
            this.elements.modalTitle.textContent = 'Add New Task';
            this.elements.taskId.value = '';
            this.elements.taskForm.reset();
            this.elements.taskPriority.value = 'medium';
            this.elements.taskRepeat.value = 'none';
            
            var tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            this.elements.taskDueDate.value = tomorrow.toISOString().split('T')[0];
            
            // Set default reminder to 1 hour before
            var reminderDate = new Date(tomorrow);
            reminderDate.setHours(reminderDate.getHours() - 1);
            this.elements.taskReminder.value = reminderDate.toISOString().slice(0, 16);
        }

        modal.classList.add('show');
        this.elements.taskTitle.focus();
    },

    closeModal: function() {
        if (this.elements.taskModal) {
            this.elements.taskModal.classList.remove('show');
        }
    },

    saveTask: function() {
        var id = this.elements.taskId.value;
        var taskData = {
            title: this.elements.taskTitle.value.trim(),
            description: this.elements.taskDescription.value.trim(),
            category: this.elements.taskCategory.value,
            priority: this.elements.taskPriority.value,
            dueDate: this.elements.taskDueDate.value,
            estTime: this.elements.taskEstTime.value,
            reminder: this.elements.taskReminder.value,
            repeatType: this.elements.taskRepeat.value,
            notes: this.elements.taskNotes.value.trim()
        };

        if (!taskData.title) {
            alert('Please enter a task title');
            return;
        }

        if (id) {
            Storage.updateTask(id, taskData);
        } else {
            Storage.addTask(taskData);
        }

        this.closeModal();
        this.renderTasks();
        this.updateTaskCounts();
        if (typeof App !== 'undefined') {
            App.updateMetrics();
        }
    },

    renderTasks: function() {
        var list = this.elements.taskList;
        if (!list) return;

        var tasks = Storage.getUserTasks();
        var filtered = tasks;

        switch (this.currentFilter) {
            case 'pending':
                filtered = tasks.filter(function(t) { return !t.completed; });
                break;
            case 'completed':
                filtered = tasks.filter(function(t) { return t.completed; });
                break;
            case 'high':
                filtered = tasks.filter(function(t) { return t.priority === 'high' && !t.completed; });
                break;
            default:
                break;
        }

        if (filtered.length === 0) {
            list.innerHTML = '<p class="empty-message">No tasks found. Create your first task!</p>';
            return;
        }

        filtered.sort(function(a, b) {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (a.dueDate && b.dueDate) {
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            if (a.dueDate) return -1;
            if (b.dueDate) return 1;
            return 0;
        });

        list.innerHTML = '';
        for (var i = 0; i < filtered.length; i++) {
            var item = this.createTaskItem(filtered[i]);
            list.appendChild(item);
        }
    },

    createTaskItem: function(task) {
        var div = document.createElement('div');
        div.className = 'task-item' + (task.completed ? ' completed' : '');
        div.dataset.id = task.id;

        var priorityLabels = {
            high: 'High',
            medium: 'Medium',
            low: 'Low'
        };

        var priorityClass = task.priority || 'medium';

        var details = (task.category || 'No category');
        if (task.dueDate) {
            var dueDate = new Date(task.dueDate);
            var today = new Date();
            var isOverdue = !task.completed && dueDate < today;
            details += ' • Due: ' + dueDate.toLocaleDateString();
            if (isOverdue) {
                details += ' ⚠️ Overdue';
            }
        }
        if (task.estTime) {
            details += ' • ⏱ ' + task.estTime + 'm';
        }
        if (task.repeatType && task.repeatType !== 'none') {
            details += ' • 🔄 ' + task.repeatType;
        }
        if (task.notes) {
            details += ' • 📝';
        }
        if (task.completed && task.completedAt) {
            var completedDate = new Date(task.completedAt);
            details += ' • ✅ Done ' + completedDate.toLocaleDateString();
        }

        div.innerHTML = 
            '<label class="checkbox-container">' +
                '<input type="checkbox" class="task-checkbox" ' + (task.completed ? 'checked' : '') + '>' +
                '<span class="checkmark"></span>' +
                '<div class="task-details">' +
                    '<span class="task-title">' + this.escapeHtml(task.title) + '</span>' +
                    (task.description ? '<span class="task-desc">' + this.escapeHtml(task.description) + '</span>' : '') +
                    '<span class="task-due">' + details + '</span>' +
                '</div>' +
            '</label>' +
            '<span class="tag ' + priorityClass + '">' + priorityLabels[priorityClass] + '</span>' +
            '<div class="task-actions-btns">' +
                '<button class="edit-btn" title="Edit Task"><i class="fa-solid fa-pen"></i></button>' +
                '<button class="delete-btn" title="Delete Task"><i class="fa-solid fa-trash"></i></button>' +
            '</div>';

        var checkbox = div.querySelector('.task-checkbox');
        checkbox.addEventListener('change', function(e) {
            e.stopPropagation();
            var updated = Storage.toggleTask(task.id);
            if (updated) {
                if (updated.completed) {
                    Storage.updateStreak();
                }
                Tasks.renderTasks();
                Tasks.updateTaskCounts();
                if (typeof App !== 'undefined') {
                    App.updateMetrics();
                }
            }
        });

        var editBtn = div.querySelector('.edit-btn');
        editBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            Tasks.openModal(task);
        });

        var deleteBtn = div.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (confirm('Delete this task?')) {
                Storage.deleteTask(task.id);
                Tasks.renderTasks();
                Tasks.updateTaskCounts();
                if (typeof App !== 'undefined') {
                    App.updateMetrics();
                }
            }
        });

        return div;
    },

    updateTaskCounts: function() {
        var tasks = Storage.getUserTasks();
        var total = tasks.length;
        var completed = tasks.filter(function(t) { return t.completed; }).length;

        var todayTasksEl = document.getElementById('tasksToday');
        if (todayTasksEl) {
            todayTasksEl.innerHTML = total + ' <span class="unit">tasks</span>';
        }

        var tasksTrendEl = document.getElementById('tasksTrend');
        if (tasksTrendEl) {
            if (total === 0) {
                tasksTrendEl.textContent = 'No tasks yet';
                tasksTrendEl.className = 'metric-trend';
            } else {
                tasksTrendEl.textContent = completed + ' completed';
                tasksTrendEl.className = 'metric-trend up';
            }
        }

        this.updateDashboardTasks();
    },

    updateDashboardTasks: function() {
        var dashboardList = document.querySelector('#todayTaskList');
        if (!dashboardList) return;

        var tasks = Storage.getUserTasks();
        var today = new Date().toDateString();
        
        // First get tasks due today (incomplete)
        var todayTasks = tasks.filter(function(t) {
            if (t.completed) return false;
            if (!t.dueDate) return false;
            return new Date(t.dueDate).toDateString() === today;
        });

        // If no tasks due today, show upcoming tasks
        if (todayTasks.length === 0) {
            todayTasks = tasks.filter(function(t) {
                if (t.completed) return false;
                if (!t.dueDate) return false;
                return new Date(t.dueDate) >= new Date();
            }).slice(0, 5);
        }

        if (todayTasks.length === 0) {
            dashboardList.innerHTML = '<p class="empty-message">No tasks for today. Add some!</p>';
            return;
        }

        dashboardList.innerHTML = '';
        var count = Math.min(todayTasks.length, 5);
        for (var i = 0; i < count; i++) {
            var task = todayTasks[i];
            var div = document.createElement('div');
            div.className = 'task-item' + (task.completed ? ' completed' : '');
            var isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
            div.innerHTML = 
                '<label class="checkbox-container">' +
                    '<input type="checkbox" class="task-checkbox" ' + (task.completed ? 'checked' : '') + ' data-id="' + task.id + '">' +
                    '<span class="checkmark"></span>' +
                    '<div class="task-details">' +
                        '<span class="task-title">' + this.escapeHtml(task.title) + (isOverdue ? ' ⚠️' : '') + '</span>' +
                        '<span class="task-due">' + (task.dueDate ? 'Due: ' + new Date(task.dueDate).toLocaleDateString() : 'No due date') + ' • ' + (task.category || 'No category') + '</span>' +
                    '</div>' +
                '</label>' +
                '<span class="tag ' + (task.priority || 'medium') + '">' + (task.priority || 'Medium') + '</span>';
            
            var checkbox = div.querySelector('.task-checkbox');
            checkbox.addEventListener('change', function() {
                var taskId = this.getAttribute('data-id');
                Storage.toggleTask(taskId);
                Tasks.updateDashboardTasks();
                Tasks.renderTasks();
                Tasks.updateTaskCounts();
                if (typeof App !== 'undefined') {
                    App.updateMetrics();
                }
            });
            
            dashboardList.appendChild(div);
        }
    },

    escapeHtml: function(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};