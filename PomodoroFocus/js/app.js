/**
 * App Module - Core application functionality
 * Fixed: Authentication, logout, theme persistence, navigation
 */

document.addEventListener('DOMContentLoaded', function() {
    App.init();
});

var App = {
    elements: {},

    init: function() {
        Storage.generateSampleUsers();
        // Apply theme IMMEDIATELY before anything else
        this.applyTheme();
        
        // Check login status
        if (!this.checkAuthentication()) {
            return;
        }
        
        this.cacheElements();
        this.updateDateTime();
        setInterval(function() { App.updateDateTime(); }, 1000);
        this.updateUserProfile();
        this.updateMetrics();
    },

    checkAuthentication: function() {
        var currentPath = window.location.pathname;
        var isLoginPage = currentPath.indexOf('login.html') !== -1;
        var isRegisterPage = currentPath.indexOf('register.html') !== -1;
        
        var isLoggedIn = Storage.isLoggedIn();
        
        // If on login/register page and already logged in, redirect to home
        if (isLoggedIn && (isLoginPage || isRegisterPage)) {
            var basePath = currentPath.substring(0, currentPath.lastIndexOf('/pages/'));
            if (basePath) {
                window.location.href = basePath + '/index.html';
            } else {
                window.location.href = '../index.html';
            }
            return false;
        }
        
        // If not logged in and not on auth pages, redirect to login
        if (!isLoggedIn && !isLoginPage && !isRegisterPage) {
            var isInPagesDir = currentPath.indexOf('/pages/') !== -1;
            if (isInPagesDir) {
                window.location.href = 'login.html';
            } else {
                window.location.href = 'pages/login.html';
            }
            return false;
        }
        
        return true;
    },

    cacheElements: function() {
        this.elements = {
            dateDisplay: document.getElementById('currentDate'),
            timeDisplay: document.getElementById('currentTime'),
            userName: document.getElementById('userName'),
            userAvatar: document.getElementById('userAvatar'),
            greetingMessage: document.getElementById('greetingMessage')
        };
    },

    updateDateTime: function() {
        var now = new Date();
        var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        var dateStr = now.toLocaleDateString('en-US', options);
        var timeStr = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        var dateElements = document.querySelectorAll('#currentDate');
        var timeElements = document.querySelectorAll('#currentTime');
        
        for (var i = 0; i < dateElements.length; i++) {
            if (dateElements[i]) dateElements[i].textContent = dateStr;
        }
        for (var i = 0; i < timeElements.length; i++) {
            if (timeElements[i]) timeElements[i].textContent = timeStr;
        }
    },

    updateUserProfile: function() {
        var user = Storage.getCurrentUser();
        if (!user) return;
        
        var nameEl = document.getElementById('userName');
        var avatarEl = document.getElementById('userAvatar');
        var greetingEl = document.getElementById('greetingMessage');
        var roleEl = document.querySelector('.user-role');
        
        if (nameEl) {
            nameEl.textContent = user.fullName || 'User';
        }
        if (avatarEl) {
            if (user.profilePicture) {
                avatarEl.innerHTML = '<img src="' + user.profilePicture + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
                avatarEl.style.background = 'transparent';
            } else {
                avatarEl.textContent = (user.fullName || 'U').charAt(0).toUpperCase();
                var theme = Storage.getTheme();
                var colors = this.getThemeColors(theme);
                avatarEl.style.background = colors.primary;
                avatarEl.style.color = colors.textColor || 'white';
            }
        }
        if (roleEl) {
            roleEl.textContent = user.role || 'Student';
        }
        if (greetingEl) {
            var hour = new Date().getHours();
            var greeting = 'Good evening';
            if (hour < 12) greeting = 'Good morning';
            else if (hour < 17) greeting = 'Good afternoon';
            greetingEl.textContent = greeting + ', ' + (user.fullName || 'User') + '! 👋';
        }
    },

    getThemeColors: function(theme) {
        var themeColors = {
            'purple': { primary: '#dda0dd', light: '#f5e8f5', name: 'Purple', textColor: '#333' },
            'pink': { primary: '#fbaed2', light: '#fef0f5', name: 'Pink', textColor: '#333' },
            'red': { primary: '#9b111e', light: '#f5e8e8', name: 'Red', textColor: 'white' },
            'blue': { primary: '#87cefa', light: '#e8f4fd', name: 'Blue', textColor: '#333' },
            'yellow': { primary: '#ffffe0', light: '#fffff0', name: 'Yellow', textColor: '#333' },
            'dark': { primary: '#1a1a2e', light: '#2d2d44', name: 'Dark', textColor: 'white' },
			'teal': { primary: '#20b2aa', light: '#e8f8f6', name: 'Teal', textColor: '#333' }
        };
        return themeColors[theme] || themeColors['purple'];
    },

    updateMetrics: function() {
        this.updateTaskMetrics();
        this.updateSessionMetrics();
        this.updateStreakMetrics();
        this.updateProgressRing();
    },

    updateTaskMetrics: function() {
        var tasks = Storage.getUserTasks();
        var today = new Date().toDateString();
        var todayTasks = tasks.filter(function(t) {
            if (!t.dueDate) return false;
            return new Date(t.dueDate).toDateString() === today && !t.completed;
        });
        var completedToday = tasks.filter(function(t) {
            if (!t.completedAt) return false;
            return new Date(t.completedAt).toDateString() === today;
        });
        
        var tasksTodayEl = document.getElementById('tasksToday');
        var tasksTrendEl = document.getElementById('tasksTrend');
        
        if (tasksTodayEl) {
            tasksTodayEl.innerHTML = todayTasks.length + ' <span class="unit">tasks</span>';
        }
        if (tasksTrendEl) {
            if (todayTasks.length === 0 && completedToday.length === 0) {
                tasksTrendEl.textContent = 'No tasks for today';
                tasksTrendEl.className = 'metric-trend';
            } else if (todayTasks.length === 0 && completedToday.length > 0) {
                tasksTrendEl.textContent = 'All done! 🎉';
                tasksTrendEl.className = 'metric-trend fire';
            } else {
                tasksTrendEl.textContent = completedToday.length + ' completed today';
                tasksTrendEl.className = 'metric-trend up';
            }
        }

        var homeTasksEl = document.getElementById('todayTasks');
        if (homeTasksEl) {
            homeTasksEl.textContent = todayTasks.length;
        }
        var homeTrendEl = document.getElementById('todayTasksTrend');
        if (homeTrendEl) {
            if (todayTasks.length === 0 && completedToday.length === 0) {
                homeTrendEl.textContent = 'No tasks for today';
                homeTrendEl.className = 'metric-trend';
            } else if (todayTasks.length === 0 && completedToday.length > 0) {
                homeTrendEl.textContent = 'All done! 🎉';
                homeTrendEl.className = 'metric-trend fire';
            } else {
                homeTrendEl.textContent = completedToday.length + ' completed today';
                homeTrendEl.className = 'metric-trend up';
            }
        }
    },

    updateSessionMetrics: function() {
        var sessions = Storage.getTodaySessions();
        var totalMinutes = sessions.reduce(function(sum, s) { return sum + s.duration; }, 0);
        
        var focusEl = document.getElementById('focusTimeToday');
        if (focusEl) {
            focusEl.innerHTML = totalMinutes + '<span class="unit">m</span>';
        }
        
        var sessionsEl = document.getElementById('sessionsToday');
        if (sessionsEl) {
            sessionsEl.innerHTML = sessions.length + ' <span class="unit">sessions</span>';
        }
        
        var focusTrendEl = document.getElementById('focusTrend');
        if (focusTrendEl) {
            if (totalMinutes === 0) {
                focusTrendEl.textContent = 'Start focusing!';
                focusTrendEl.className = 'metric-trend';
            } else {
                focusTrendEl.textContent = totalMinutes + ' minutes today';
                focusTrendEl.className = 'metric-trend up';
            }
        }
        
        var sessionsTrendEl = document.getElementById('sessionsTrend');
        if (sessionsTrendEl) {
            if (sessions.length === 0) {
                sessionsTrendEl.textContent = 'Complete a session';
                sessionsTrendEl.className = 'metric-trend';
            } else {
                sessionsTrendEl.textContent = sessions.length + ' sessions done';
                sessionsTrendEl.className = 'metric-trend up';
            }
        }

        var totalSessionsEl = document.getElementById('totalSessions');
        var totalTimeEl = document.getElementById('totalTime');
        var sessionTrendEl = document.getElementById('sessionTrend');
        var timeTrendEl = document.getElementById('timeTrend');
        
        var allSessions = Storage.getUserSessions();
        var totalAllMinutes = allSessions.reduce(function(sum, s) { return sum + s.duration; }, 0);
        
        if (totalSessionsEl) {
            totalSessionsEl.textContent = allSessions.length;
        }
        if (totalTimeEl) {
            totalTimeEl.innerHTML = totalAllMinutes + '<span class="unit">m</span>';
        }
        if (sessionTrendEl) {
            if (allSessions.length === 0) {
                sessionTrendEl.textContent = 'Start your first!';
                sessionTrendEl.className = 'metric-trend';
            } else {
                sessionTrendEl.textContent = allSessions.length + ' total sessions';
                sessionTrendEl.className = 'metric-trend up';
            }
        }
        if (timeTrendEl) {
            if (totalAllMinutes === 0) {
                timeTrendEl.textContent = 'Keep going!';
                timeTrendEl.className = 'metric-trend';
            } else {
                timeTrendEl.textContent = totalAllMinutes + ' minutes total';
                timeTrendEl.className = 'metric-trend up';
            }
        }
    },

    updateStreakMetrics: function() {
        var streak = Storage.getStreak();
        
        var streakEl = document.getElementById('streakDays');
        if (streakEl) {
            streakEl.innerHTML = streak.count + ' <span class="unit">days</span>';
        }
        
        var streakStatusEl = document.getElementById('streakStatus');
        if (streakStatusEl) {
            if (streak.count === 0) {
                streakStatusEl.textContent = 'Start your streak! 🔥';
            } else {
                streakStatusEl.textContent = streak.count + ' day streak! 🔥';
            }
        }

        var homeStreakEl = document.getElementById('streakCount');
        if (homeStreakEl) {
            homeStreakEl.innerHTML = streak.count + ' <span class="unit">days</span>';
        }
        var homeStreakMsg = document.getElementById('streakMessage');
        if (homeStreakMsg) {
            if (streak.count === 0) {
                homeStreakMsg.textContent = 'Start your streak! 🔥';
            } else {
                homeStreakMsg.textContent = streak.count + ' day streak! 🔥';
            }
        }
    },

    updateProgressRing: function() {
        var progress = Storage.getTodayProgress();
        var percent = progress.percentage;
        
        var ring = document.getElementById('dailyProgressRing');
        var percentEl = document.getElementById('dailyProgressPercent');
        var textEl = document.getElementById('dailyProgressText');
        var messageEl = document.getElementById('progressMessage');
        
        if (ring) {
            var circumference = 596.9;
            var offset = circumference - ((percent / 100) * circumference);
            ring.style.strokeDashoffset = offset;
        }
        if (percentEl) {
            percentEl.textContent = percent + '%';
        }
        if (textEl) {
            textEl.textContent = progress.minutes + 'm / ' + progress.goal + 'm';
        }
        if (messageEl) {
            if (progress.minutes === 0) {
                messageEl.textContent = 'Start your first session!';
            } else if (percent >= 100) {
                messageEl.textContent = '🎉 Daily goal achieved! Amazing!';
            } else {
                messageEl.textContent = "You're " + percent + "% there! Keep going!";
            }
        }
    },

    applyTheme: function() {
        var theme = Storage.getTheme();
        var colors = this.getThemeColors(theme);
        
        // Set CSS variables
        document.documentElement.style.setProperty('--primary-purple', colors.primary);
        document.documentElement.style.setProperty('--primary-light', colors.light);
        
        // Dark theme adjustments
        if (theme === 'dark') {
            document.documentElement.style.setProperty('--text-dark', '#ffffff');
            document.documentElement.style.setProperty('--bg-app', '#0f0f1a');
            document.documentElement.style.setProperty('--bg-white', '#1a1a2e');
            document.documentElement.style.setProperty('--border-color', '#2d2d44');
            document.documentElement.style.setProperty('--text-muted', '#8888aa');
        } else {
            document.documentElement.style.setProperty('--text-dark', '#1e1e2f');
            document.documentElement.style.setProperty('--bg-app', '#f4f5fa');
            document.documentElement.style.setProperty('--bg-white', '#ffffff');
            document.documentElement.style.setProperty('--border-color', '#e5e6f2');
            document.documentElement.style.setProperty('--text-muted', '#7c809b');
        }
        
        // Update progress rings
        var rings = document.querySelectorAll('.progress-ring__fill');
        for (var i = 0; i < rings.length; i++) {
            rings[i].style.stroke = colors.primary;
        }
        
        // Update avatars (but preserve profile pictures)
        var avatars = document.querySelectorAll('.avatar');
        var user = Storage.getCurrentUser();
        for (var i = 0; i < avatars.length; i++) {
            var avatar = avatars[i];
            if (user && user.profilePicture) {
                avatar.innerHTML = '<img src="' + user.profilePicture + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
                avatar.style.background = 'transparent';
            } else {
                avatar.style.background = colors.primary;
                avatar.style.color = colors.textColor || 'white';
            }
        }
        
        // Update theme options in settings
        var options = document.querySelectorAll('.theme-option-settings');
        for (var i = 0; i < options.length; i++) {
            if (options[i].getAttribute('data-theme') === theme) {
                options[i].classList.add('active');
                var check = options[i].querySelector('.theme-check');
                if (check) check.textContent = '✅';
            } else {
                options[i].classList.remove('active');
                var check = options[i].querySelector('.theme-check');
                if (check) check.textContent = '';
            }
        }
        
        // Update theme preview
        var previewColor = document.querySelector('.preview-color');
        if (previewColor) {
            previewColor.style.background = colors.primary;
        }
        var themeNameEl = document.getElementById('currentThemeName');
        if (themeNameEl) {
            themeNameEl.textContent = colors.name;
        }
        
        // Update profile avatar if on profile page
        var profileAvatar = document.getElementById('profileAvatar');
        if (profileAvatar && user && !user.profilePicture) {
            profileAvatar.style.background = colors.primary;
            profileAvatar.style.color = colors.textColor || 'white';
        }
        
        // Update achievement cards on profile page
        var achievementCards = document.querySelectorAll('.achievement-card.unlocked');
        for (var i = 0; i < achievementCards.length; i++) {
            achievementCards[i].style.borderColor = colors.primary;
        }
        
        // Update stat values on profile page
        var statValues = document.querySelectorAll('.profile-stat .stat-value');
        for (var i = 0; i < statValues.length; i++) {
            statValues[i].style.color = colors.primary;
        }
        
        // Update chart bars
        var chartBars = document.querySelectorAll('.chart-bar');
        for (var i = 0; i < chartBars.length; i++) {
            chartBars[i].style.background = colors.primary;
        }
    },

    handleLogout: function() {
        if (confirm('Are you sure you want to logout?')) {
            Storage.logoutUser();
            var currentPath = window.location.pathname;
            var isInPagesDir = currentPath.indexOf('/pages/') !== -1;
            if (isInPagesDir) {
                window.location.href = 'login.html';
            } else {
                window.location.href = 'pages/login.html';
            }
        }
    }
};

// Make handleLogout globally accessible
window.handleLogout = function() {
    App.handleLogout();
};

// Also make App available globally
window.App = App;