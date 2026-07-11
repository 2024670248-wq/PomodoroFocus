/**
 * Reminders Module - Handles all reminder management
 * Add, edit, delete, and track reminders with due dates
 */

document.addEventListener('DOMContentLoaded', function() {
    Reminders.init();
});

var Reminders = {
    elements: {},

    init: function() {
        this.cacheElements();
        this.setupEventListeners();
        this.renderReminders();
        this.updateMetrics();
        this.checkUpcomingReminders();
        
        // Check reminders every minute
        setInterval(function() { Reminders.checkUpcomingReminders(); }, 60000);
    },

    cacheElements: function() {
        this.elements = {
            reminderList: document.getElementById('reminderList'),
            reminderModal: document.getElementById('reminderModal'),
            reminderForm: document.getElementById('reminderForm'),
            modalTitle: document.getElementById('reminderModalTitle'),
            reminderId: document.getElementById('reminderId'),
            reminderTitle: document.getElementById('reminderTitle'),
            reminderDate: document.getElementById('reminderDate'),
            reminderTime: document.getElementById('reminderTime'),
            addBtn: document.getElementById('addReminderBtn'),
            closeModal: document.querySelector('.close-modal'),
            totalReminders: document.getElementById('totalReminders'),
            upcomingReminders: document.getElementById('upcomingReminders'),
            reminderTrend: document.getElementById('reminderTrend'),
            upcomingTrend: document.getElementById('upcomingTrend')
        };
    },

    setupEventListeners: function() {
        if (this.elements.addBtn) {
            this.elements.addBtn.addEventListener('click', function() {
                Reminders.openModal();
            });
        }

        if (this.elements.closeModal) {
            this.elements.closeModal.addEventListener('click', function() {
                Reminders.closeModal();
            });
        }

        if (this.elements.reminderModal) {
            this.elements.reminderModal.addEventListener('click', function(e) {
                if (e.target === Reminders.elements.reminderModal) {
                    Reminders.closeModal();
                }
            });
        }

        if (this.elements.reminderForm) {
            this.elements.reminderForm.addEventListener('submit', function(e) {
                e.preventDefault();
                Reminders.saveReminder();
            });
        }
    },

    openModal: function(reminder) {
        var modal = this.elements.reminderModal;
        if (!modal) return;

        if (reminder) {
            this.elements.modalTitle.textContent = 'Edit Reminder';
            this.elements.reminderId.value = reminder.id;
            this.elements.reminderTitle.value = reminder.title;
            this.elements.reminderDate.value = reminder.date || '';
            this.elements.reminderTime.value = reminder.time || '';
        } else {
            this.elements.modalTitle.textContent = 'Add Reminder';
            this.elements.reminderId.value = '';
            this.elements.reminderForm.reset();
            
            // Set default date to tomorrow
            var tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            this.elements.reminderDate.value = tomorrow.toISOString().split('T')[0];
            this.elements.reminderTime.value = '09:00';
        }

        modal.classList.add('show');
        this.elements.reminderTitle.focus();
    },

    closeModal: function() {
        if (this.elements.reminderModal) {
            this.elements.reminderModal.classList.remove('show');
        }
    },

    saveReminder: function() {
        var id = this.elements.reminderId.value;
        var reminderData = {
            title: this.elements.reminderTitle.value.trim(),
            date: this.elements.reminderDate.value,
            time: this.elements.reminderTime.value
        };

        if (!reminderData.title) {
            alert('Please enter a reminder');
            return;
        }

        if (id) {
            Storage.updateReminder(id, reminderData);
        } else {
            Storage.addReminder(reminderData);
        }

        this.closeModal();
        this.renderReminders();
        this.updateMetrics();
    },

    renderReminders: function() {
        var list = this.elements.reminderList;
        if (!list) return;

        var reminders = Storage.getUserReminders();
        
        // Sort by date
        reminders.sort(function(a, b) {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            if (a.date && b.date) {
                return new Date(a.date) - new Date(b.date);
            }
            if (a.date) return -1;
            if (b.date) return 1;
            return 0;
        });

        if (reminders.length === 0) {
            list.innerHTML = '<p class="empty-message">No reminders set. Add one now!</p>';
            return;
        }

        list.innerHTML = '';
        for (var i = 0; i < reminders.length; i++) {
            var item = this.createReminderItem(reminders[i]);
            list.appendChild(item);
        }
    },

    createReminderItem: function(reminder) {
        var div = document.createElement('div');
        div.className = 'task-item' + (reminder.completed ? ' completed' : '');
        div.dataset.id = reminder.id;

        var isUpcoming = this.isUpcoming(reminder);
        var dateObj = reminder.date ? new Date(reminder.date) : null;
        var dateStr = dateObj ? dateObj.toLocaleDateString() : 'No date';
        var timeStr = reminder.time || '';
        var isOverdue = !reminder.completed && dateObj && dateObj < new Date();

        var statusLabel = 'Pending';
        var statusClass = 'medium';
        if (reminder.completed) {
            statusLabel = 'Done ✅';
            statusClass = 'low';
        } else if (isOverdue) {
            statusLabel = 'Overdue ⚠️';
            statusClass = 'high';
        } else if (isUpcoming) {
            statusLabel = 'Upcoming 🔔';
            statusClass = 'high';
        }

        var displayDate = dateStr;
        if (timeStr) {
            displayDate += ' • ' + timeStr;
        }

        div.innerHTML = 
            '<div class="task-details">' +
                '<span class="task-title">' + this.escapeHtml(reminder.title) + '</span>' +
                '<span class="task-due">' + displayDate + '</span>' +
            '</div>' +
            '<span class="tag ' + statusClass + '">' + statusLabel + '</span>' +
            '<div class="task-actions-btns">' +
                '<button class="edit-btn" title="Edit Reminder"><i class="fa-solid fa-pen"></i></button>' +
                '<button class="delete-btn" title="Delete Reminder"><i class="fa-solid fa-trash"></i></button>' +
            '</div>';

        // Edit button
        var editBtn = div.querySelector('.edit-btn');
        editBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            Reminders.openModal(reminder);
        });

        // Delete button
        var deleteBtn = div.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (confirm('Delete this reminder?')) {
                Storage.deleteReminder(reminder.id);
                Reminders.renderReminders();
                Reminders.updateMetrics();
            }
        });

        // Click to toggle completion
        div.addEventListener('click', function() {
            var updated = Storage.updateReminder(reminder.id, {
                completed: !reminder.completed
            });
            if (updated) {
                Reminders.renderReminders();
                Reminders.updateMetrics();
            }
        });

        return div;
    },

    isUpcoming: function(reminder) {
        if (reminder.completed) return false;
        if (!reminder.date) return false;
        
        var reminderDate = new Date(reminder.date);
        if (reminder.time) {
            var timeParts = reminder.time.split(':');
            reminderDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]));
        }
        
        var now = new Date();
        var diff = (reminderDate - now) / (1000 * 60 * 60);
        return diff >= 0 && diff <= 48;
    },

    updateMetrics: function() {
        var reminders = Storage.getUserReminders();
        var total = reminders.length;
        var completed = 0;
        for (var i = 0; i < reminders.length; i++) {
            if (reminders[i].completed) completed++;
        }
        var upcoming = 0;
        for (var i = 0; i < reminders.length; i++) {
            if (this.isUpcoming(reminders[i])) upcoming++;
        }

        if (this.elements.totalReminders) {
            this.elements.totalReminders.textContent = total;
        }

        if (this.elements.upcomingReminders) {
            this.elements.upcomingReminders.textContent = upcoming;
        }

        if (this.elements.reminderTrend) {
            if (total === 0) {
                this.elements.reminderTrend.textContent = 'No reminders yet';
                this.elements.reminderTrend.className = 'metric-trend';
            } else {
                this.elements.reminderTrend.textContent = completed + ' completed';
                this.elements.reminderTrend.className = 'metric-trend up';
            }
        }

        if (this.elements.upcomingTrend) {
            if (upcoming === 0) {
                this.elements.upcomingTrend.textContent = 'No upcoming reminders';
                this.elements.upcomingTrend.className = 'metric-trend';
            } else {
                this.elements.upcomingTrend.textContent = upcoming + ' reminders soon';
                this.elements.upcomingTrend.className = 'metric-trend fire';
            }
        }
    },

    checkUpcomingReminders: function() {
        var reminders = Storage.getUserReminders();
        var settings = Storage.getUserSettings();
        
        if (!settings.notificationsEnabled) return;

        for (var i = 0; i < reminders.length; i++) {
            var reminder = reminders[i];
            if (reminder.completed) continue;
            if (!reminder.date) continue;
            
            var reminderDate = new Date(reminder.date);
            if (reminder.time) {
                var timeParts = reminder.time.split(':');
                reminderDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]));
            }
            
            var now = new Date();
            var diffMinutes = (reminderDate - now) / (1000 * 60);
            
            // Notify if within 10 minutes and not notified yet
            if (diffMinutes > 0 && diffMinutes <= 10 && !reminder.notified) {
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('PomodoroFocus Reminder', {
                        body: reminder.title + ' - ' + reminderDate.toLocaleString(),
                        icon: '🔔'
                    });
                }
                // Mark as notified
                Storage.updateReminder(reminder.id, { notified: true });
            }
            
            // Reset notification flag if reminder is far away
            if (diffMinutes > 60 && reminder.notified) {
                Storage.updateReminder(reminder.id, { notified: false });
            }
        }

        // Request notification permission if not granted
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    },

    escapeHtml: function(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};