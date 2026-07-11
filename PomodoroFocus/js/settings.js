/**
 * Settings Module - Handles all user preferences and theme customization
 */

document.addEventListener('DOMContentLoaded', function() {
    Settings.init();
});

var Settings = {
    elements: {},

    init: function() {
        this.cacheElements();
        this.loadSettings();
        this.setupEventListeners();
        this.applyTheme();
        this.loadUserProfile();
    },

    cacheElements: function() {
        this.elements = {
            soundToggle: document.getElementById('soundToggle'),
            notificationToggle: document.getElementById('notificationToggle'),
            themeOptions: document.querySelectorAll('.theme-option'),
            themePreview: document.getElementById('currentThemeName'),
            userNameInput: document.getElementById('userNameInput'),
            userRoleInput: document.getElementById('userRoleInput'),
            saveProfileBtn: document.getElementById('saveProfileBtn')
        };
    },

    loadSettings: function() {
        var settings = Storage.getSettings();
        
        if (this.elements.soundToggle) {
            this.elements.soundToggle.checked = settings.soundEnabled !== false;
        }
        
        if (this.elements.notificationToggle) {
            this.elements.notificationToggle.checked = settings.notificationsEnabled !== false;
        }
    },

    setupEventListeners: function() {
        // Sound toggle
        if (this.elements.soundToggle) {
            this.elements.soundToggle.addEventListener('change', function() {
                Storage.updateSettings({ soundEnabled: Settings.elements.soundToggle.checked });
            });
        }

        // Notification toggle
        if (this.elements.notificationToggle) {
            this.elements.notificationToggle.addEventListener('change', function() {
                Storage.updateSettings({ notificationsEnabled: Settings.elements.notificationToggle.checked });
                if (Settings.elements.notificationToggle.checked) {
                    Settings.requestNotificationPermission();
                }
            });
        }

        // Theme options
        if (this.elements.themeOptions) {
            var options = this.elements.themeOptions;
            for (var i = 0; i < options.length; i++) {
                options[i].addEventListener('click', function() {
                    var theme = this.getAttribute('data-theme');
                    Settings.applyTheme(theme);
                });
            }
        }

        // Save profile
        if (this.elements.saveProfileBtn) {
            this.elements.saveProfileBtn.addEventListener('click', function() {
                Settings.saveUserProfile();
            });
        }

        // Enter key for profile inputs
        if (this.elements.userNameInput) {
            this.elements.userNameInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') Settings.saveUserProfile();
            });
        }
        if (this.elements.userRoleInput) {
            this.elements.userRoleInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') Settings.saveUserProfile();
            });
        }
    },

    applyTheme: function(themeName) {
        var theme = themeName || Storage.getTheme();
        var themeColors = {
            'purple': { primary: '#635bff', light: '#e8e7ff', name: 'Purple' },
            'pink': { primary: '#ff6b8a', light: '#ffe8ee', name: 'Pink' },
            'red': { primary: '#ff4a4a', light: '#ffe3e3', name: 'Red' },
            'blue': { primary: '#2caeff', light: '#e5f3ff', name: 'Blue' },
            'yellow': { primary: '#ffaa2c', light: '#fff5e0', name: 'Yellow' },
            'pink-purple': { primary: '#ff6b8a', light: '#ffe8ee', name: 'Pink + Purple' },
            'purple-blue': { primary: '#635bff', light: '#e8e7ff', name: 'Purple + Blue' },
            'pink-yellow': { primary: '#ffaa2c', light: '#fff5e0', name: 'Pink + Yellow' },
            'sunset': { primary: '#ff6b35', light: '#fff0e8', name: 'Sunset' },
            'cotton-candy': { primary: '#dda0dd', light: '#f5e8f5', name: 'Cotton Candy' }
        };

        var colors = themeColors[theme] || themeColors.purple;
        
        // Update CSS variables
        document.documentElement.style.setProperty('--primary-purple', colors.primary);
        document.documentElement.style.setProperty('--primary-light', colors.light);
        
        // Update progress rings
        var rings = document.querySelectorAll('.progress-ring__fill');
        for (var i = 0; i < rings.length; i++) {
            rings[i].style.stroke = colors.primary;
        }
        
        // Update avatars
        var avatars = document.querySelectorAll('.avatar');
        for (var i = 0; i < avatars.length; i++) {
            avatars[i].style.backgroundColor = colors.primary;
        }
        
        // Update active nav items
        var navItems = document.querySelectorAll('.nav-item.active');
        for (var i = 0; i < navItems.length; i++) {
            navItems[i].style.backgroundColor = colors.light;
            navItems[i].style.color = colors.primary;
            navItems[i].style.borderColor = colors.primary + '25';
        }

        // Update primary buttons
        var primaryBtns = document.querySelectorAll('.primary-btn');
        for (var i = 0; i < primaryBtns.length; i++) {
            primaryBtns[i].style.backgroundColor = colors.primary;
        }

        // Update timer buttons
        var startBtn = document.getElementById('btn-start');
        if (startBtn && !startBtn.classList.contains('pause-state')) {
            startBtn.style.backgroundColor = '#ff4a4a';
        }

        // Update theme options
        if (this.elements.themeOptions) {
            var options = this.elements.themeOptions;
            for (var i = 0; i < options.length; i++) {
                if (options[i].getAttribute('data-theme') === theme) {
                    options[i].classList.add('active');
                } else {
                    options[i].classList.remove('active');
                }
            }
        }

        // Update preview text
        if (this.elements.themePreview) {
            this.elements.themePreview.textContent = colors.name;
        }

        // Save theme
        Storage.saveTheme(theme);
    },

    loadUserProfile: function() {
        var user = Storage.getUser();
        if (this.elements.userNameInput) {
            this.elements.userNameInput.value = user.name || 'Aisya';
        }
        if (this.elements.userRoleInput) {
            this.elements.userRoleInput.value = user.role || 'Student';
        }
    },

    saveUserProfile: function() {
        var name = this.elements.userNameInput ? this.elements.userNameInput.value.trim() || 'Aisya' : 'Aisya';
        var role = this.elements.userRoleInput ? this.elements.userRoleInput.value.trim() || 'Student' : 'Student';
        
        Storage.updateUser({ name: name, role: role });
        
        // Update all page displays
        var nameElements = document.querySelectorAll('#userName');
        for (var i = 0; i < nameElements.length; i++) {
            nameElements[i].textContent = name;
        }
        var avatarElements = document.querySelectorAll('#userAvatar');
        for (var i = 0; i < avatarElements.length; i++) {
            avatarElements[i].textContent = name.charAt(0).toUpperCase();
        }
        
        // Update greeting
        var greetingEl = document.getElementById('greetingMessage');
        if (greetingEl) {
            var hour = new Date().getHours();
            var greeting = 'Good evening';
            if (hour < 12) greeting = 'Good morning';
            else if (hour < 17) greeting = 'Good afternoon';
            greetingEl.textContent = greeting + ', ' + name + '! 👋';
        }

        // Update avatar colors
        var themeColors = {
            'purple': '#635bff', 'pink': '#ff6b8a', 'red': '#ff4a4a',
            'blue': '#2caeff', 'yellow': '#ffaa2c', 'pink-purple': '#ff6b8a',
            'purple-blue': '#635bff', 'pink-yellow': '#ffaa2c',
            'sunset': '#ff6b35', 'cotton-candy': '#dda0dd'
        };
        var colors = Storage.getTheme();
        var avatars = document.querySelectorAll('.avatar');
        for (var i = 0; i < avatars.length; i++) {
            avatars[i].style.backgroundColor = themeColors[colors] || '#635bff';
        }
        
        alert('Profile saved successfully!');
    },

    requestNotificationPermission: function() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
};