/**
 * Storage Module - Complete rewrite with all fixes
 * Handles all localStorage operations with proper user isolation
 * Fixed: Theme persistence, user data isolation, friends, achievements, data persistence
 */

const Storage = {
    // Storage keys
    KEYS: {
        USERS: 'pomodoro_users',
        SESSIONS: 'pomodoro_session',
        CURRENT_USER: 'pomodoro_current_user',
        TASKS: 'pomodoro_tasks',
        REMINDERS: 'pomodoro_reminders',
        SESSIONS_HISTORY: 'pomodoro_sessions_history',
        FEEDBACK: 'pomodoro_feedback',
        STREAK: 'pomodoro_streak',
        THEME: 'pomodoro_theme',
        FRIEND_REQUESTS: 'pomodoro_friend_requests',
        ACHIEVEMENTS: 'pomodoro_achievements',
        USER_SETTINGS: 'pomodoro_user_settings',
        SAMPLE_DATA_INITIALIZED: 'pomodoro_sample_data_initialized',
        NOTIFICATIONS: 'pomodoro_notifications'
    },

    // ========== GENERIC METHODS ==========
    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Error getting ' + key + ':', e);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error saving ' + key + ':', e);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Error removing ' + key + ':', e);
            return false;
        }
    },

    // ========== USER AUTHENTICATION ==========
    getUsers() {
        return this.get(this.KEYS.USERS, []);
    },

    saveUsers(users) {
        return this.set(this.KEYS.USERS, users);
    },

    registerUser(userData) {
        const users = this.getUsers();
        
        if (users.some(u => u.username === userData.username)) {
            return { success: false, error: 'Username already taken' };
        }
        if (users.some(u => u.email === userData.email)) {
            return { success: false, error: 'Email already registered' };
        }
        
        const newUser = {
            id: Date.now().toString(),
            fullName: userData.fullName,
            username: userData.username,
            email: userData.email,
            password: userData.password,
            bio: userData.bio || 'Hello! I\'m using PomodoroFocus! 🍅',
            role: userData.role || 'Student',
            profilePicture: null,
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        
        users.push(newUser);
        this.saveUsers(users);
        this.initUserData(newUser.id);
        
        return { success: true, user: newUser };
    },

    loginUser(usernameOrEmail, password) {
        const users = this.getUsers();
        const user = users.find(u => 
            (u.username === usernameOrEmail || u.email === usernameOrEmail) && 
            u.password === password
        );
        
        if (!user) {
            return { success: false, error: 'Invalid credentials' };
        }
        
        user.lastLogin = new Date().toISOString();
        this.saveUsers(users);
        
        this.set(this.KEYS.CURRENT_USER, user);
        
        return { success: true, user: user };
    },

    logoutUser() {
        this.remove(this.KEYS.CURRENT_USER);
        return true;
    },

    getCurrentUser() {
        return this.get(this.KEYS.CURRENT_USER, null);
    },

    isLoggedIn() {
        return this.get(this.KEYS.CURRENT_USER) !== null;
    },

    // ========== INITIALIZE USER DATA ==========
    initUserData(userId) {
        // Only initialize if data doesn't already exist
        if (!this.get(this.KEYS.TASKS + '_' + userId)) {
            this.set(this.KEYS.TASKS + '_' + userId, this.getSampleTasks(userId));
        }
        if (!this.get(this.KEYS.SESSIONS_HISTORY + '_' + userId)) {
            this.set(this.KEYS.SESSIONS_HISTORY + '_' + userId, this.getSampleSessions(userId));
        }
        if (!this.get(this.KEYS.REMINDERS + '_' + userId)) {
            this.set(this.KEYS.REMINDERS + '_' + userId, this.getSampleReminders(userId));
        }
        if (!this.get(this.KEYS.ACHIEVEMENTS + '_' + userId)) {
            this.set(this.KEYS.ACHIEVEMENTS + '_' + userId, this.getSampleAchievements(userId));
        }
        if (!this.get(this.KEYS.FRIEND_REQUESTS + '_' + userId)) {
            this.set(this.KEYS.FRIEND_REQUESTS + '_' + userId, []);
        }
        if (!this.get(this.KEYS.STREAK + '_' + userId)) {
            this.set(this.KEYS.STREAK + '_' + userId, { count: 3, lastDate: new Date().toISOString() });
        }
        if (!this.get(this.KEYS.USER_SETTINGS + '_' + userId)) {
            this.set(this.KEYS.USER_SETTINGS + '_' + userId, {
                soundEnabled: true,
                notificationsEnabled: true,
                timerDurations: { pomodoro: 25, short: 5, long: 15 }
            });
        }
        if (!this.get(this.KEYS.NOTIFICATIONS + '_' + userId)) {
            this.set(this.KEYS.NOTIFICATIONS + '_' + userId, this.getSampleNotifications(userId));
        }
    },

    // ========== AISYA'S SAMPLE DATA ==========
    getSampleTasks(userId) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const twoDays = new Date(today);
        twoDays.setDate(twoDays.getDate() + 2);
        const threeDays = new Date(today);
        threeDays.setDate(threeDays.getDate() + 3);
        const fourDays = new Date(today);
        fourDays.setDate(fourDays.getDate() + 4);
        const fiveDays = new Date(today);
        fiveDays.setDate(fiveDays.getDate() + 5);
        const sevenDays = new Date(today);
        sevenDays.setDate(sevenDays.getDate() + 7);
        const tenDays = new Date(today);
        tenDays.setDate(tenDays.getDate() + 10);
        const twoWeeks = new Date(today);
        twoWeeks.setDate(twoWeeks.getDate() + 14);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        const threeDaysAgo = new Date(today);
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        const fiveDaysAgo = new Date(today);
        fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        const twoWeeksAgo = new Date(today);
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
        
        return [
            // High Priority - Upcoming
            {
                id: (Date.now() + 1).toString(),
                userId: userId,
                title: 'Complete CSC566 Project Report',
                description: 'Finalize the database design project report with ERD, normalization, and implementation details',
                category: 'Study',
                priority: 'high',
                dueDate: threeDays.toISOString().split('T')[0],
                estTime: 180,
                reminder: twoDays.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Need to include all diagrams and sample queries. Submit via Moodle.',
                completed: false,
                createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 2).toString(),
                userId: userId,
                title: 'CSC541 Group Project - Final Submission',
                description: 'Complete the system implementation and documentation for the group project',
                category: 'Study',
                priority: 'high',
                dueDate: fiveDays.toISOString().split('T')[0],
                estTime: 240,
                reminder: fourDays.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Make sure to test all features before submission',
                completed: false,
                createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 3).toString(),
                userId: userId,
                title: 'CSC508 Test Preparation',
                description: 'Review all lecture notes, practice past year questions for midterm test',
                category: 'Study',
                priority: 'high',
                dueDate: sevenDays.toISOString().split('T')[0],
                estTime: 300,
                reminder: fiveDays.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Focus on chapters 4-7: Data Structures and Algorithms',
                completed: false,
                createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
                completedAt: null
            },

            // Medium Priority - Upcoming
            {
                id: (Date.now() + 4).toString(),
                userId: userId,
                title: 'Revise Image Processing Notes',
                description: 'Review all lecture slides and practice problems for Image Processing',
                category: 'Study',
                priority: 'medium',
                dueDate: twoDays.toISOString().split('T')[0],
                estTime: 120,
                reminder: tomorrow.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Focus on image enhancement and segmentation techniques',
                completed: false,
                createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 5).toString(),
                userId: userId,
                title: 'Study Calculus Chapter 5 - Integration',
                description: 'Learn integration techniques: substitution, integration by parts, and applications',
                category: 'Study',
                priority: 'medium',
                dueDate: fourDays.toISOString().split('T')[0],
                estTime: 150,
                reminder: threeDays.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Practice 20 integration problems from the textbook',
                completed: false,
                createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 6).toString(),
                userId: userId,
                title: 'Prepare CSC577 Presentation Slides',
                description: 'Create presentation slides for the final project on Machine Learning',
                category: 'Work',
                priority: 'medium',
                dueDate: tenDays.toISOString().split('T')[0],
                estTime: 90,
                reminder: sevenDays.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Include introduction, methodology, results, and conclusion',
                completed: false,
                createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 7).toString(),
                userId: userId,
                title: 'Group Meeting - CSC541',
                description: 'Weekly group meeting to discuss project progress and assign tasks',
                category: 'Study',
                priority: 'medium',
                dueDate: tomorrow.toISOString().split('T')[0],
                estTime: 60,
                reminder: today.toISOString().slice(0, 16),
                repeatType: 'weekly',
                notes: 'Prepare progress report before meeting',
                completed: false,
                createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
                completedAt: null
            },

            // Low Priority - Upcoming
            {
                id: (Date.now() + 8).toString(),
                userId: userId,
                title: 'Exercise for 30 Minutes',
                description: 'Cardio and stretching routine to stay healthy and active',
                category: 'Health',
                priority: 'low',
                dueDate: today.toISOString().split('T')[0],
                estTime: 30,
                reminder: today.toISOString().slice(0, 16),
                repeatType: 'daily',
                notes: '15 min cardio + 15 min stretching',
                completed: false,
                createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
                completedAt: null
            },
            {
                id: (Date.now() + 9).toString(),
                userId: userId,
                title: 'Drink 2L of Water Daily',
                description: 'Stay hydrated throughout the day using the water bottle with measurements',
                category: 'Health',
                priority: 'low',
                dueDate: today.toISOString().split('T')[0],
                estTime: 0,
                reminder: null,
                repeatType: 'daily',
                notes: 'Track water intake using the bottle marks',
                completed: false,
                createdAt: new Date(Date.now() - 21 * 86400000).toISOString(),
                completedAt: null
            },

            // Completed Tasks
            {
                id: (Date.now() + 10).toString(),
                userId: userId,
                title: 'Read Chapter 3 - Database Design',
                description: 'Read the assigned chapter for CSC566 class on normalization',
                category: 'Study',
                priority: 'medium',
                dueDate: yesterday.toISOString().split('T')[0],
                estTime: 60,
                reminder: twoDaysAgo.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Took detailed notes on normalization forms',
                completed: true,
                createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 2 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 11).toString(),
                userId: userId,
                title: 'Submit Math Homework - Week 5',
                description: 'Complete all problems on page 45-48 and submit online',
                category: 'Study',
                priority: 'high',
                dueDate: twoDaysAgo.toISOString().split('T')[0],
                estTime: 45,
                reminder: threeDaysAgo.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Checked answers with answer key',
                completed: true,
                createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 3 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 12).toString(),
                userId: userId,
                title: 'CSC541 Group Project - Database Design',
                description: 'Completed the database design for the group project',
                category: 'Study',
                priority: 'high',
                dueDate: fiveDaysAgo.toISOString().split('T')[0],
                estTime: 180,
                reminder: weekAgo.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Created ERD and normalized to 3NF',
                completed: true,
                createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 7 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 13).toString(),
                userId: userId,
                title: 'French Vocabulary Practice - Lesson 3',
                description: 'Practice vocabulary and grammar exercises for Lesson 3',
                category: 'Study',
                priority: 'low',
                dueDate: threeDaysAgo.toISOString().split('T')[0],
                estTime: 30,
                reminder: fiveDaysAgo.toISOString().slice(0, 16),
                repeatType: 'weekly',
                notes: 'Focus on past tense verbs',
                completed: true,
                createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 4 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 14).toString(),
                userId: userId,
                title: 'Chapter 2 Summary - Machine Learning',
                description: 'Write a summary of Chapter 2: Supervised Learning',
                category: 'Study',
                priority: 'medium',
                dueDate: weekAgo.toISOString().split('T')[0],
                estTime: 90,
                reminder: twoWeeksAgo.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Include key algorithms and applications',
                completed: true,
                createdAt: new Date(Date.now() - 16 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 10 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 15).toString(),
                userId: userId,
                title: 'Prepare for CSC508 Quiz',
                description: 'Review all lecture notes and practice questions for the quiz',
                category: 'Study',
                priority: 'high',
                dueDate: fiveDaysAgo.toISOString().split('T')[0],
                estTime: 120,
                reminder: weekAgo.toISOString().slice(0, 16),
                repeatType: 'none',
                notes: 'Quiz covers chapters 1-3',
                completed: true,
                createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 6 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 16).toString(),
                userId: userId,
                title: 'Draft CSC577 Research Paper',
                description: 'Write the first draft of the machine learning research paper',
                category: 'Work',
                priority: 'medium',
                dueDate: twoWeeksAgo.toISOString().split('T')[0],
                estTime: 240,
                reminder: null,
                repeatType: 'none',
                notes: 'Include literature review, methodology, and results',
                completed: true,
                createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
                completedAt: new Date(Date.now() - 15 * 86400000).toISOString()
            }
        ];
    },

    getSampleSessions(userId) {
        const today = new Date();
        const sessions = [];
        
        // Generate 30+ sessions across different days with realistic patterns
        const sessionTypes = ['pomodoro', 'pomodoro', 'pomodoro', 'short', 'pomodoro', 'pomodoro', 'short', 'pomodoro', 'pomodoro', 'short'];
        const durations = [25, 25, 25, 5, 25, 25, 5, 25, 25, 5];
        const times = [
            '09:00', '09:45', '10:30', '10:55', '11:30', '12:15', '12:40', 
            '14:00', '14:45', '15:10', '16:00', '16:45', '17:30', '20:00', '20:45', '21:30'
        ];
        
        // Generate sessions for the last 30 days
        for (let day = 0; day < 30; day++) {
            const date = new Date(today);
            date.setDate(date.getDate() - day);
            
            // Skip weekends (Saturday and Sunday) - less sessions
            const dayOfWeek = date.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const numSessions = isWeekend ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 5) + 2;
            
            for (let i = 0; i < numSessions; i++) {
                const sessionDate = new Date(date);
                const timeIdx = Math.floor(Math.random() * times.length);
                const [hours, minutes] = times[timeIdx].split(':').map(Number);
                sessionDate.setHours(hours + (i * 2), (minutes + (i * 5)) % 60, 0, 0);
                
                const typeIdx = i % sessionTypes.length;
                sessions.push({
                    id: (Date.now() + day * 10 + i).toString(),
                    userId: userId,
                    type: sessionTypes[typeIdx],
                    duration: durations[typeIdx] + (i % 3 === 0 ? 5 : 0),
                    createdAt: sessionDate.toISOString()
                });
            }
        }
        
        return sessions;
    },

    getSampleReminders(userId) {
        const today = new Date();
        
        return [
            {
                id: (Date.now() + 1).toString(),
                userId: userId,
                title: '📝 Submit CSC566 Project Report',
                date: new Date(today.getTime() + 3 * 86400000).toISOString().split('T')[0],
                time: '23:30',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 2).toString(),
                userId: userId,
                title: '📚 CSC508 Test Review',
                date: new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0],
                time: '20:00',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 3).toString(),
                userId: userId,
                title: '👥 Group Meeting - CSC541',
                date: new Date(today.getTime() + 1 * 86400000).toISOString().split('T')[0],
                time: '14:00',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 4).toString(),
                userId: userId,
                title: '📖 Study Group - Calculus',
                date: new Date(today.getTime() + 2 * 86400000).toISOString().split('T')[0],
                time: '10:00',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 5).toString(),
                userId: userId,
                title: '🎯 CSC541 Final Project Submission',
                date: new Date(today.getTime() + 5 * 86400000).toISOString().split('T')[0],
                time: '23:59',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 6).toString(),
                userId: userId,
                title: '🏋️ Exercise Reminder',
                date: today.toISOString().split('T')[0],
                time: '17:00',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            },
            {
                id: (Date.now() + 7).toString(),
                userId: userId,
                title: '💧 Drink Water Reminder',
                date: today.toISOString().split('T')[0],
                time: '10:00',
                completed: false,
                notified: false,
                createdAt: new Date().toISOString()
            }
        ];
    },

    getSampleAchievements(userId) {
        return [
            {
                key: 'first_task',
                name: 'First Task Created',
                description: 'Created your first task!',
                icon: '📝',
                unlockedAt: new Date(Date.now() - 60 * 86400000).toISOString()
            },
            {
                key: 'task_master_10',
                name: 'Task Master',
                description: 'Completed 10 tasks!',
                icon: '👑',
                unlockedAt: new Date(Date.now() - 45 * 86400000).toISOString()
            },
            {
                key: 'task_master_50',
                name: 'Productivity Master',
                description: 'Completed 50 tasks!',
                icon: '🏆',
                unlockedAt: new Date(Date.now() - 15 * 86400000).toISOString()
            },
            {
                key: 'streak_3',
                name: '3-Day Streak',
                description: '3 days in a row of productivity!',
                icon: '🔥',
                unlockedAt: new Date(Date.now() - 50 * 86400000).toISOString()
            },
            {
                key: 'streak_7',
                name: '7-Day Streak',
                description: '7 days in a row of productivity!',
                icon: '🌟',
                unlockedAt: new Date(Date.now() - 30 * 86400000).toISOString()
            },
            {
                key: 'streak_30',
                name: '30-Day Streak',
                description: '30 days in a row of productivity!',
                icon: '⭐',
                unlockedAt: new Date(Date.now() - 5 * 86400000).toISOString()
            },
            {
                key: 'first_session',
                name: 'First Focus Session',
                description: 'Completed your first Pomodoro session!',
                icon: '🍅',
                unlockedAt: new Date(Date.now() - 55 * 86400000).toISOString()
            },
            {
                key: 'session_master_50',
                name: 'Focus Master',
                description: 'Completed 50 focus sessions!',
                icon: '🎯',
                unlockedAt: new Date(Date.now() - 20 * 86400000).toISOString()
            },
            {
                key: 'session_master_100',
                name: 'Focus Legend',
                description: 'Completed 100 focus sessions!',
                icon: '🏅',
                unlockedAt: new Date(Date.now() - 3 * 86400000).toISOString()
            },
            {
                key: 'perfect_week',
                name: 'Perfect Week',
                description: '7 days streak - perfect consistency!',
                icon: '📅',
                unlockedAt: new Date(Date.now() - 30 * 86400000).toISOString()
            },
            {
                key: 'early_bird',
                name: 'Early Bird',
                description: 'Completed a task before 8 AM!',
                icon: '🌅',
                unlockedAt: new Date(Date.now() - 12 * 86400000).toISOString()
            },
            {
                key: 'productive_day',
                name: 'Productive Day',
                description: 'Completed 5+ tasks in a single day!',
                icon: '⚡',
                unlockedAt: new Date(Date.now() - 10 * 86400000).toISOString()
            },
            {
                key: 'balanced_worker',
                name: 'Balanced Worker',
                description: 'Completed tasks in 3+ different categories!',
                icon: '🎭',
                unlockedAt: new Date(Date.now() - 7 * 86400000).toISOString()
            }
        ];
    },

    getSampleNotifications(userId) {
        const today = new Date();
        
        return [
            {
                id: (Date.now() + 1).toString(),
                userId: userId,
                title: '📝 Assignment Due Tomorrow',
                message: 'CSC566 Project Report is due tomorrow at 11:59 PM',
                type: 'reminder',
                isRead: false,
                createdAt: new Date(today.getTime() - 2 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 2).toString(),
                userId: userId,
                title: '🏆 Achievement Unlocked',
                message: 'You\'ve completed 50 tasks! You\'re a Productivity Master!',
                type: 'achievement',
                isRead: false,
                createdAt: new Date(today.getTime() - 15 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 3).toString(),
                userId: userId,
                title: '🔥 30-Day Streak!',
                message: 'Amazing! You\'ve maintained a 30-day productivity streak!',
                type: 'achievement',
                isRead: false,
                createdAt: new Date(today.getTime() - 5 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 4).toString(),
                userId: userId,
                title: '📊 Weekly Report Ready',
                message: 'Your weekly productivity report is ready. Check it out!',
                type: 'report',
                isRead: true,
                createdAt: new Date(today.getTime() - 8 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 5).toString(),
                userId: userId,
                title: '👥 Group Meeting Reminder',
                message: 'CSC541 group meeting is scheduled for tomorrow at 2:00 PM',
                type: 'reminder',
                isRead: true,
                createdAt: new Date(today.getTime() - 1 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 6).toString(),
                userId: userId,
                title: '🎯 Focus Legend!',
                message: 'You\'ve completed 100 focus sessions! You\'re a Focus Legend!',
                type: 'achievement',
                isRead: false,
                createdAt: new Date(today.getTime() - 3 * 86400000).toISOString()
            },
            {
                id: (Date.now() + 7).toString(),
                userId: userId,
                title: '📚 Study Reminder',
                message: 'Don\'t forget to study Calculus Chapter 5 - Integration',
                type: 'reminder',
                isRead: false,
                createdAt: new Date(today.getTime() - 12 * 86400000).toISOString()
            }
        ];
    },

    // ========== GENERATE SAMPLE USERS ==========
    generateSampleUsers() {
        // Check if sample data already initialized - only run once
        if (this.get(this.KEYS.SAMPLE_DATA_INITIALIZED)) {
            return;
        }

        const existingUsers = this.getUsers();
        if (existingUsers.length > 0) {
            // If users exist but flag not set, set it
            this.set(this.KEYS.SAMPLE_DATA_INITIALIZED, true);
            return;
        }

        const sampleUsers = [
            {
                id: 'sample_user_1',
                fullName: 'Aisya Natasya',
                username: 'aisya',
                email: 'aisya@gmail.com',
                password: 'password123',
                bio: 'Computer Science student passionate about AI and machine learning. 🚀',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-01-15T08:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_2',
                fullName: 'Farzanna Shahmyna',
                username: 'faza',
                email: 'faza@gmail.com',
                password: 'password123',
                bio: 'Final year Software Engineering student. Love coding and matcha',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-01-20T09:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_3',
                fullName: 'Daniel Chong Wei',
                username: 'daniel_chong',
                email: 'daniel@example.com',
                password: 'password123',
                bio: 'Data Science enthusiast. Learning new things every day! 📊',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-02-01T10:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_4',
                fullName: 'Faliesya Najwa',
                username: 'faliesya',
                email: 'faliesya@gmail.com',
                password: 'password123',
                bio: 'Aspiring UX/UI Designer. Creativity meets functionality! 🎨',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-02-10T11:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_5',
                fullName: 'Hakim Bin Musa',
                username: 'hakim_musa',
                email: 'hakim@example.com',
                password: 'password123',
                bio: 'Cybersecurity researcher. Protecting data one day at a time 🔒',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-02-15T12:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_6',
                fullName: 'Nur Azriena',
                username: 'azriena',
                email: 'azriena@gmail.com',
                password: 'password123',
                bio: 'Digital Marketing student. Social media and content creation 📱',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-03-01T13:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_7',
                fullName: 'Amir Bin Hassan',
                username: 'amir_hassan',
                email: 'amir@example.com',
                password: 'password123',
                bio: 'Mechanical Engineering student. Building the future 🏗️',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-03-10T14:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_8',
                fullName: 'Sofia Binti Rahman',
                username: 'sofia_rahman',
                email: 'sofia@example.com',
                password: 'password123',
                bio: 'Psychology student. Understanding the human mind 🧠',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-03-20T15:00:00.000Z',
                lastLogin: new Date().toISOString()
            },
            {
                id: 'sample_user_9',
                fullName: 'Jason Lee Wen',
                username: 'jason_lee',
                email: 'jason@example.com',
                password: 'password123',
                bio: 'Business Administration student. Entrepreneurship and leadership 📈',
                role: 'Student',
                profilePicture: null,
                createdAt: '2026-04-01T16:00:00.000Z',
                lastLogin: new Date().toISOString()
            }
        ];

        // Save sample users
        this.saveUsers(sampleUsers);
        this.set(this.KEYS.SAMPLE_DATA_INITIALIZED, true);

        // Initialize data for each sample user
        sampleUsers.forEach(user => {
            this.initUserData(user.id);
        });

        // Generate friends and requests
        this.generateSampleFriendships(sampleUsers);
    },

    generateSampleFriendships(sampleUsers) {
        // Friends relationships (mutual)
        const friendships = [
            ['sample_user_1', 'sample_user_2'],
            ['sample_user_1', 'sample_user_4'],
            ['sample_user_2', 'sample_user_6'],
            ['sample_user_3', 'sample_user_5'],
            ['sample_user_3', 'sample_user_9'],
            ['sample_user_4', 'sample_user_8'],
            ['sample_user_5', 'sample_user_7'],
            ['sample_user_6', 'sample_user_8'],
            ['sample_user_7', 'sample_user_9'],
            ['sample_user_1', 'sample_user_8'],
            ['sample_user_2', 'sample_user_4'],
            ['sample_user_3', 'sample_user_7']
        ];

        // Pending friend requests (incoming)
        const pendingRequests = [
            { sender: 'sample_user_5', receiver: 'sample_user_2' },
            { sender: 'sample_user_6', receiver: 'sample_user_9' },
            { sender: 'sample_user_7', receiver: 'sample_user_4' }
        ];

        // Sent friend requests (outgoing)
        const sentRequests = [
            { sender: 'sample_user_3', receiver: 'sample_user_8' },
            { sender: 'sample_user_1', receiver: 'sample_user_9' },
            { sender: 'sample_user_2', receiver: 'sample_user_5' }
        ];

        // Process friendships
        friendships.forEach(([user1Id, user2Id]) => {
            const user1Requests = this.get(this.KEYS.FRIEND_REQUESTS + '_' + user1Id, []);
            const user2Requests = this.get(this.KEYS.FRIEND_REQUESTS + '_' + user2Id, []);
            
            const request1 = {
                id: 'friend_' + Date.now() + '_' + Math.random(),
                senderId: user1Id,
                receiverId: user2Id,
                status: 'accepted',
                createdAt: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString()
            };
            const request2 = {
                id: 'friend_' + Date.now() + '_' + Math.random(),
                senderId: user2Id,
                receiverId: user1Id,
                status: 'accepted',
                createdAt: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString()
            };
            
            user1Requests.push(request1);
            user2Requests.push(request2);
            
            this.set(this.KEYS.FRIEND_REQUESTS + '_' + user1Id, user1Requests);
            this.set(this.KEYS.FRIEND_REQUESTS + '_' + user2Id, user2Requests);
        });

        // Process pending requests
        pendingRequests.forEach(({ sender, receiver }) => {
            const receiverRequests = this.get(this.KEYS.FRIEND_REQUESTS + '_' + receiver, []);
            const request = {
                id: 'pending_' + Date.now() + '_' + Math.random(),
                senderId: sender,
                receiverId: receiver,
                status: 'pending',
                createdAt: new Date(Date.now() - Math.random() * 5 * 86400000).toISOString()
            };
            receiverRequests.push(request);
            this.set(this.KEYS.FRIEND_REQUESTS + '_' + receiver, receiverRequests);
        });

        // Process sent requests
        sentRequests.forEach(({ sender, receiver }) => {
            const senderRequests = this.get(this.KEYS.FRIEND_REQUESTS + '_' + sender, []);
            const request = {
                id: 'sent_' + Date.now() + '_' + Math.random(),
                senderId: sender,
                receiverId: receiver,
                status: 'pending',
                createdAt: new Date(Date.now() - Math.random() * 5 * 86400000).toISOString()
            };
            senderRequests.push(request);
            this.set(this.KEYS.FRIEND_REQUESTS + '_' + sender, senderRequests);
        });
    },

    // ========== USER-SPECIFIC DATA ACCESSORS ==========
    _getUserKey(baseKey) {
        const user = this.getCurrentUser();
        if (!user) return null;
        return baseKey + '_' + user.id;
    },

    // Tasks
    getUserTasks() {
        const key = this._getUserKey(this.KEYS.TASKS);
        return key ? this.get(key, []) : [];
    },

    saveUserTasks(tasks) {
        const key = this._getUserKey(this.KEYS.TASKS);
        return key ? this.set(key, tasks) : false;
    },

    addTask(task) {
        const tasks = this.getUserTasks();
        const newTask = {
            id: Date.now().toString(),
            userId: this.getCurrentUser()?.id,
            ...task,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };
        tasks.push(newTask);
        this.saveUserTasks(tasks);
        this.checkAchievements();
        return newTask;
    },

    updateTask(taskId, updates) {
        const tasks = this.getUserTasks();
        const index = tasks.findIndex(t => t.id === taskId);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...updates };
            this.saveUserTasks(tasks);
            if (updates.completed) {
                this.updateStreak();
                this.checkAchievements();
            }
            return tasks[index];
        }
        return null;
    },

    deleteTask(taskId) {
        const tasks = this.getUserTasks();
        const filtered = tasks.filter(t => t.id !== taskId);
        this.saveUserTasks(filtered);
        return true;
    },

    toggleTask(taskId) {
        const tasks = this.getUserTasks();
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveUserTasks(tasks);
            if (task.completed) {
                this.updateStreak();
                this.checkAchievements();
            }
            return task;
        }
        return null;
    },

    getTodayTasks() {
        const tasks = this.getUserTasks();
        const today = new Date().toDateString();
        return tasks.filter(t => {
            if (!t.dueDate) return false;
            return new Date(t.dueDate).toDateString() === today && !t.completed;
        });
    },

    // Sessions
    getUserSessions() {
        const key = this._getUserKey(this.KEYS.SESSIONS_HISTORY);
        return key ? this.get(key, []) : [];
    },

    saveUserSessions(sessions) {
        const key = this._getUserKey(this.KEYS.SESSIONS_HISTORY);
        return key ? this.set(key, sessions) : false;
    },

    addSession(session) {
        const sessions = this.getUserSessions();
        const newSession = {
            id: Date.now().toString(),
            userId: this.getCurrentUser()?.id,
            ...session,
            createdAt: new Date().toISOString()
        };
        sessions.push(newSession);
        this.saveUserSessions(sessions);
        this.updateStreak();
        this.checkAchievements();
        return newSession;
    },

    getTodaySessions() {
        const sessions = this.getUserSessions();
        const today = new Date().toDateString();
        return sessions.filter(s => new Date(s.createdAt).toDateString() === today);
    },

    getWeekSessions() {
        const sessions = this.getUserSessions();
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return sessions.filter(s => new Date(s.createdAt) >= weekAgo);
    },

    getMonthSessions() {
        const sessions = this.getUserSessions();
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return sessions.filter(s => new Date(s.createdAt) >= monthAgo);
    },

    // Reminders
    getUserReminders() {
        const key = this._getUserKey(this.KEYS.REMINDERS);
        return key ? this.get(key, []) : [];
    },

    saveUserReminders(reminders) {
        const key = this._getUserKey(this.KEYS.REMINDERS);
        return key ? this.set(key, reminders) : false;
    },

    addReminder(reminder) {
        const reminders = this.getUserReminders();
        const newReminder = {
            id: Date.now().toString(),
            userId: this.getCurrentUser()?.id,
            ...reminder,
            completed: false,
            notified: false,
            createdAt: new Date().toISOString()
        };
        reminders.push(newReminder);
        this.saveUserReminders(reminders);
        return newReminder;
    },

    updateReminder(reminderId, updates) {
        const reminders = this.getUserReminders();
        const index = reminders.findIndex(r => r.id === reminderId);
        if (index !== -1) {
            reminders[index] = { ...reminders[index], ...updates };
            this.saveUserReminders(reminders);
            return reminders[index];
        }
        return null;
    },

    deleteReminder(reminderId) {
        const reminders = this.getUserReminders();
        const filtered = reminders.filter(r => r.id !== reminderId);
        this.saveUserReminders(filtered);
        return true;
    },

    // ========== NOTIFICATIONS ==========
    getUserNotifications() {
        const key = this._getUserKey(this.KEYS.NOTIFICATIONS);
        return key ? this.get(key, []) : [];
    },

    saveUserNotifications(notifications) {
        const key = this._getUserKey(this.KEYS.NOTIFICATIONS);
        return key ? this.set(key, notifications) : false;
    },

    addNotification(notification) {
        const notifications = this.getUserNotifications();
        const newNotification = {
            id: Date.now().toString(),
            userId: this.getCurrentUser()?.id,
            ...notification,
            isRead: false,
            createdAt: new Date().toISOString()
        };
        notifications.push(newNotification);
        this.saveUserNotifications(notifications);
        return newNotification;
    },

    markNotificationRead(notificationId) {
        const notifications = this.getUserNotifications();
        const index = notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            notifications[index].isRead = true;
            this.saveUserNotifications(notifications);
            return true;
        }
        return false;
    },

    getUnreadNotifications() {
        const notifications = this.getUserNotifications();
        return notifications.filter(n => !n.isRead);
    },

    // ========== STREAK ==========
    getStreak() {
        const key = this._getUserKey(this.KEYS.STREAK);
        if (!key) return { count: 0, lastDate: null };
        
        const streak = this.get(key, { count: 0, lastDate: null });
        if (streak.lastDate) {
            const last = new Date(streak.lastDate);
            const now = new Date();
            const diff = (now - last) / (1000 * 60 * 60 * 24);
            if (diff > 1.5) {
                streak.count = 0;
                streak.lastDate = null;
                this.set(key, streak);
            }
        }
        return streak;
    },

    updateStreak() {
        const key = this._getUserKey(this.KEYS.STREAK);
        if (!key) return { count: 0, lastDate: null };
        
        const streak = this.get(key, { count: 0, lastDate: null });
        const today = new Date().toDateString();
        
        if (streak.lastDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toDateString();
            
            if (streak.lastDate === yesterdayStr) {
                streak.count += 1;
            } else if (streak.lastDate !== today) {
                streak.count = 1;
            }
            streak.lastDate = today;
            this.set(key, streak);
        }
        return streak;
    },

    // ========== ACHIEVEMENTS ==========
    getUserAchievements() {
        const key = this._getUserKey(this.KEYS.ACHIEVEMENTS);
        return key ? this.get(key, []) : [];
    },

    saveUserAchievements(achievements) {
        const key = this._getUserKey(this.KEYS.ACHIEVEMENTS);
        return key ? this.set(key, achievements) : false;
    },

    unlockAchievement(achievementKey, achievementData) {
        const achievements = this.getUserAchievements();
        if (achievements.some(a => a.key === achievementKey)) {
            return false;
        }
        
        const newAchievement = {
            key: achievementKey,
            name: achievementData.name,
            description: achievementData.description,
            icon: achievementData.icon,
            unlockedAt: new Date().toISOString()
        };
        
        achievements.push(newAchievement);
        this.saveUserAchievements(achievements);
        
        this.addNotification({
            title: '🏆 Achievement Unlocked!',
            message: `${achievementData.icon} ${achievementData.name}: ${achievementData.description}`,
            type: 'achievement'
        });
        
        return newAchievement;
    },

    checkAchievements() {
        const user = this.getCurrentUser();
        if (!user) return;
        
        const tasks = this.getUserTasks();
        const completedTasks = tasks.filter(t => t.completed).length;
        const totalTasks = tasks.length;
        const sessions = this.getUserSessions();
        const totalSessions = sessions.length;
        const streak = this.getStreak();
        
        // Calculate completed today
        const today = new Date().toDateString();
        const completedToday = tasks.filter(t => {
            if (!t.completedAt) return false;
            return new Date(t.completedAt).toDateString() === today;
        }).length;
        
        // Check categories
        const categories = {};
        tasks.forEach(t => {
            if (t.category && t.completed) {
                categories[t.category] = (categories[t.category] || 0) + 1;
            }
        });
        const hasMultipleCategories = Object.keys(categories).length >= 3;
        
        const achievements = {
            'first_task': {
                name: 'First Task Created',
                description: 'Created your first task!',
                icon: '📝',
                condition: totalTasks >= 1
            },
            'task_master_10': {
                name: 'Task Master',
                description: 'Completed 10 tasks!',
                icon: '👑',
                condition: completedTasks >= 10
            },
            'task_master_50': {
                name: 'Productivity Master',
                description: 'Completed 50 tasks!',
                icon: '🏆',
                condition: completedTasks >= 50
            },
            'task_master_100': {
                name: 'Ultimate Achiever',
                description: 'Completed 100 tasks!',
                icon: '💎',
                condition: completedTasks >= 100
            },
            'streak_3': {
                name: '3-Day Streak',
                description: 'Maintained a 3-day streak!',
                icon: '🔥',
                condition: streak.count >= 3
            },
            'streak_7': {
                name: '7-Day Streak',
                description: 'Maintained a 7-day streak!',
                icon: '🌟',
                condition: streak.count >= 7
            },
            'streak_30': {
                name: '30-Day Streak',
                description: 'Maintained a 30-day streak!',
                icon: '⭐',
                condition: streak.count >= 30
            },
            'first_session': {
                name: 'First Focus Session',
                description: 'Completed your first Pomodoro session!',
                icon: '🍅',
                condition: totalSessions >= 1
            },
            'session_master_50': {
                name: 'Focus Master',
                description: 'Completed 50 focus sessions!',
                icon: '🎯',
                condition: totalSessions >= 50
            },
            'session_master_100': {
                name: 'Focus Legend',
                description: 'Completed 100 focus sessions!',
                icon: '🏅',
                condition: totalSessions >= 100
            },
            'perfect_week': {
                name: 'Perfect Week',
                description: 'Completed tasks every day for a week!',
                icon: '📅',
                condition: streak.count >= 7
            },
            'early_bird': {
                name: 'Early Bird',
                description: 'Completed a task before 8 AM!',
                icon: '🌅',
                condition: tasks.some(t => {
                    if (!t.completedAt) return false;
                    const hour = new Date(t.completedAt).getHours();
                    return hour < 8;
                })
            },
            'productive_day': {
                name: 'Productive Day',
                description: 'Completed 5+ tasks in a single day!',
                icon: '⚡',
                condition: completedToday >= 5
            },
            'balanced_worker': {
                name: 'Balanced Worker',
                description: 'Completed tasks in 3+ different categories!',
                icon: '🎭',
                condition: hasMultipleCategories
            }
        };
        
        for (const [key, data] of Object.entries(achievements)) {
            if (data.condition) {
                this.unlockAchievement(key, data);
            }
        }
    },

    // ========== FRIENDS ==========
    getUserFriendRequests() {
        const key = this._getUserKey(this.KEYS.FRIEND_REQUESTS);
        return key ? this.get(key, []) : [];
    },

    saveUserFriendRequests(requests) {
        const key = this._getUserKey(this.KEYS.FRIEND_REQUESTS);
        return key ? this.set(key, requests) : false;
    },

    sendFriendRequest(targetUserId) {
        const requests = this.getUserFriendRequests();
        
        const existing = requests.find(r => 
            (r.senderId === targetUserId || r.receiverId === targetUserId) && 
            r.status !== 'rejected'
        );
        if (existing) {
            if (existing.status === 'accepted') {
                return { success: false, error: 'Already friends' };
            }
            return { success: false, error: 'Request already pending' };
        }
        
        const request = {
            id: Date.now().toString(),
            senderId: this.getCurrentUser().id,
            receiverId: targetUserId,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        requests.push(request);
        this.saveUserFriendRequests(requests);
        return { success: true, request };
    },

    respondToFriendRequest(requestId, response) {
        const requests = this.getUserFriendRequests();
        const index = requests.findIndex(r => r.id === requestId);
        if (index === -1) {
            return { success: false, error: 'Request not found' };
        }
        
        requests[index].status = response === 'accept' ? 'accepted' : 'rejected';
        this.saveUserFriendRequests(requests);
        return { success: true };
    },

    cancelFriendRequest(requestId) {
        const requests = this.getUserFriendRequests();
        const filtered = requests.filter(r => r.id !== requestId);
        this.saveUserFriendRequests(filtered);
        return true;
    },

    removeFriend(friendId) {
        const requests = this.getUserFriendRequests();
        const filtered = requests.filter(r => 
            !((r.senderId === this.getCurrentUser().id && r.receiverId === friendId) ||
              (r.senderId === friendId && r.receiverId === this.getCurrentUser().id))
        );
        this.saveUserFriendRequests(filtered);
        return true;
    },

    getFriends() {
        const user = this.getCurrentUser();
        if (!user) return [];
        
        const allUsers = this.getUsers();
        const requests = this.getUserFriendRequests();
        const accepted = requests.filter(r => r.status === 'accepted');
        
        const friendIds = accepted.map(r => 
            r.senderId === user.id ? r.receiverId : r.senderId
        );
        
        return allUsers.filter(u => friendIds.includes(u.id));
    },

    getPendingRequests() {
        const user = this.getCurrentUser();
        if (!user) return [];
        
        const requests = this.getUserFriendRequests();
        return requests.filter(r => 
            r.receiverId === user.id && r.status === 'pending'
        );
    },

    getSentRequests() {
        const user = this.getCurrentUser();
        if (!user) return [];
        
        const requests = this.getUserFriendRequests();
        return requests.filter(r => 
            r.senderId === user.id && r.status === 'pending'
        );
    },

    searchUsers(query) {
        const user = this.getCurrentUser();
        if (!user) return [];
        
        const allUsers = this.getUsers();
        const friends = this.getFriends();
        const friendIds = friends.map(f => f.id);
        const requests = this.getUserFriendRequests();
        const pendingIds = requests
            .filter(r => r.status === 'pending')
            .map(r => r.senderId === user.id ? r.receiverId : r.senderId);
        
        return allUsers.filter(u => 
            u.id !== user.id &&
            !friendIds.includes(u.id) &&
            !pendingIds.includes(u.id) &&
            (u.username.toLowerCase().includes(query.toLowerCase()) ||
             u.fullName.toLowerCase().includes(query.toLowerCase()))
        );
    },

    // ========== USER SETTINGS ==========
    getUserSettings() {
        const key = this._getUserKey(this.KEYS.USER_SETTINGS);
        if (!key) return this.getDefaultSettings();
        return this.get(key, this.getDefaultSettings());
    },

    saveUserSettings(settings) {
        const key = this._getUserKey(this.KEYS.USER_SETTINGS);
        return key ? this.set(key, settings) : false;
    },

    getDefaultSettings() {
        return {
            soundEnabled: true,
            notificationsEnabled: true,
            timerDurations: { pomodoro: 25, short: 5, long: 15 }
        };
    },

    // ========== FEEDBACK ==========
    getUserFeedback() {
        const key = this._getUserKey(this.KEYS.FEEDBACK);
        return key ? this.get(key, []) : [];
    },

    saveUserFeedback(feedback) {
        const key = this._getUserKey(this.KEYS.FEEDBACK);
        return key ? this.set(key, feedback) : false;
    },

    addFeedback(feedbackData) {
        const feedback = this.getUserFeedback();
        const newFeedback = {
            id: Date.now().toString(),
            userId: this.getCurrentUser()?.id,
            ...feedbackData,
            createdAt: new Date().toISOString()
        };
        feedback.push(newFeedback);
        this.saveUserFeedback(feedback);
        return newFeedback;
    },

    // ========== USER PROFILE ==========
    updateUserProfile(updates) {
        const users = this.getUsers();
        const user = this.getCurrentUser();
        if (!user) return { success: false, error: 'Not logged in' };
        
        const index = users.findIndex(u => u.id === user.id);
        if (index === -1) {
            return { success: false, error: 'User not found' };
        }
        
        users[index] = { ...users[index], ...updates };
        this.saveUsers(users);
        this.set(this.KEYS.CURRENT_USER, users[index]);
        return { success: true, user: users[index] };
    },

    changePassword(currentPassword, newPassword) {
        const user = this.getCurrentUser();
        if (!user) return { success: false, error: 'Not logged in' };
        
        if (user.password !== currentPassword) {
            return { success: false, error: 'Current password is incorrect' };
        }
        
        if (newPassword.length < 6) {
            return { success: false, error: 'New password must be at least 6 characters' };
        }
        
        return this.updateUserProfile({ password: newPassword });
    },

    // ========== STATISTICS ==========
    getTaskStats() {
        const tasks = this.getUserTasks();
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        
        return { total, completed, pending };
    },

    getSessionStats() {
        const sessions = this.getUserSessions();
        const total = sessions.length;
        const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
        
        return { totalSessions: total, totalMinutes };
    },

    getTodayProgress() {
        const sessions = this.getTodaySessions();
        const minutes = sessions.reduce((sum, s) => sum + s.duration, 0);
        const goal = 60;
        const percentage = Math.min((minutes / goal) * 100, 100);
        
        return { minutes, goal, percentage: Math.round(percentage) };
    },

    getProductivity() {
        const stats = this.getTaskStats();
        if (stats.total === 0) return 0;
        return Math.round((stats.completed / stats.total) * 100);
    },

    getTotalTime() {
        const sessions = this.getUserSessions();
        return sessions.reduce((sum, s) => sum + s.duration, 0);
    },

    getWeeklyStats() {
        const sessions = this.getWeekSessions();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const stats = {};
        
        // Initialize all days with 0
        for (let i = 0; i < 7; i++) {
            stats[days[i]] = 0;
        }
        
        // Fill with actual data
        sessions.forEach(s => {
            const day = new Date(s.createdAt).getDay();
            stats[days[day]] = (stats[days[day]] || 0) + s.duration;
        });
        
        // Return as array in order: Mon, Tue, Wed, Thu, Fri, Sat, Sun
        const ordered = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const result = [];
        ordered.forEach(day => {
            result.push(stats[day] || 0);
        });
        
        return result;
    },

    // ========== THEME ==========
    getTheme() {
        return this.get(this.KEYS.THEME, 'purple');
    },

    saveTheme(theme) {
        this.set(this.KEYS.THEME, theme);
        return true;
    }
};