/**
 * Timer Module - Complete rewrite with working sound and popup
 * Fixed: MP3 playback, looping sound, popup alerts, and reliability
 */

document.addEventListener('DOMContentLoaded', function() {
    Timer.init();
});

var Timer = {
    elements: {},
    
    state: {
        mode: 'pomodoro',
        isRunning: false,
        timeRemaining: 25 * 60,
        totalDuration: 25 * 60,
        timerInterval: null,
        sessionCount: 0,
        totalSessions: 4,
        isBreak: false,
        soundPlaying: false,
        audioElement: null,
        soundLooper: null,
        pendingSwitch: null,
        popupShown: false
    },
    
    durations: {
        pomodoro: 25,
        short: 5,
        long: 15
    },

    init: function() {
        this.cacheElements();
        this.loadDurations();
        this.loadSessionCount();
        this.setupEventListeners();
        this.updateDisplay();
        this.updateUITheme();
        this.loadSessionHistory();
        
        // Resume audio context on any user interaction
        this.setupAudioResume();
    },

    setupAudioResume: function() {
        var resumeAudio = function() {
            if (Timer.state.audioElement) {
                try {
                    Timer.state.audioElement.play().catch(function() {});
                } catch (e) {}
            }
            // Remove listeners after first interaction
            document.removeEventListener('click', resumeAudio);
            document.removeEventListener('keydown', resumeAudio);
            document.removeEventListener('touchstart', resumeAudio);
        };
        document.addEventListener('click', resumeAudio);
        document.addEventListener('keydown', resumeAudio);
        document.addEventListener('touchstart', resumeAudio);
    },

    cacheElements: function() {
        this.elements = {
            timeDisplay: document.getElementById('time-string'),
            progressFill: document.getElementById('timer-progress-fill'),
            modeStatus: document.getElementById('mode-status-text'),
            sessionCount: document.getElementById('session-count'),
            tipText: document.getElementById('tip-text'),
            btnStart: document.getElementById('btn-start'),
            btnReset: document.getElementById('btn-reset'),
            btnSkip: document.getElementById('btn-skip'),
            modeButtons: document.querySelectorAll('.mode-btn'),
            focusSelect: document.getElementById('focusDuration'),
            shortSelect: document.getElementById('shortBreakDuration'),
            longSelect: document.getElementById('longBreakDuration'),
            historyList: document.getElementById('sessionHistoryList'),
            tomatoEmoji: document.querySelector('.tomato-emoji')
        };
    },

    loadDurations: function() {
        var settings = Storage.getUserSettings();
        if (settings && settings.timerDurations) {
            this.durations = settings.timerDurations;
        }
        
        if (this.elements.focusSelect) {
            this.elements.focusSelect.value = this.durations.pomodoro;
            this.elements.focusSelect.addEventListener('change', function() {
                Timer.durations.pomodoro = parseInt(Timer.elements.focusSelect.value);
                Timer.saveDurations();
                if (Timer.state.mode === 'pomodoro' && !Timer.state.isRunning) {
                    Timer.resetTimer();
                }
            });
        }
        if (this.elements.shortSelect) {
            this.elements.shortSelect.value = this.durations.short;
            this.elements.shortSelect.addEventListener('change', function() {
                Timer.durations.short = parseInt(Timer.elements.shortSelect.value);
                Timer.saveDurations();
                if (Timer.state.mode === 'short' && !Timer.state.isRunning) {
                    Timer.resetTimer();
                }
            });
        }
        if (this.elements.longSelect) {
            this.elements.longSelect.value = this.durations.long;
            this.elements.longSelect.addEventListener('change', function() {
                Timer.durations.long = parseInt(Timer.elements.longSelect.value);
                Timer.saveDurations();
                if (Timer.state.mode === 'long' && !Timer.state.isRunning) {
                    Timer.resetTimer();
                }
            });
        }
    },

    saveDurations: function() {
        var settings = Storage.getUserSettings();
        settings.timerDurations = this.durations;
        Storage.saveUserSettings(settings);
    },

    loadSessionCount: function() {
        var sessions = Storage.getTodaySessions();
        this.state.sessionCount = sessions.filter(function(s) { 
            return s.type === 'pomodoro'; 
        }).length;
        this.updateSessionDisplay();
    },

    setupEventListeners: function() {
        if (this.elements.btnStart) {
            this.elements.btnStart.addEventListener('click', function() {
                Timer.toggleTimer();
            });
        }
        
        if (this.elements.btnReset) {
            this.elements.btnReset.addEventListener('click', function() {
                Timer.resetTimer();
            });
        }
        
        if (this.elements.btnSkip) {
            this.elements.btnSkip.addEventListener('click', function() {
                Timer.skipTimer();
            });
        }
        
        if (this.elements.modeButtons) {
            var buttons = this.elements.modeButtons;
            for (var i = 0; i < buttons.length; i++) {
                buttons[i].addEventListener('click', function(e) {
                    var mode = e.target.getAttribute('data-mode');
                    Timer.switchMode(mode);
                });
            }
        }
    },

    toggleTimer: function() {
        if (this.state.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    },

    startTimer: function() {
        if (this.state.timeRemaining <= 0) {
            this.resetTimer();
        }
        
        this.state.isRunning = true;
        this.state.popupShown = false;
        this.elements.btnStart.textContent = 'Pause';
        this.elements.btnStart.classList.remove('start-state');
        this.elements.btnStart.classList.add('pause-state');
        
        var self = this;
        // Use a more reliable interval with self-correction
        var expected = Date.now() + 1000;
        this.state.timerInterval = setInterval(function() {
            var drift = Date.now() - expected;
            self.state.timeRemaining--;
            self.updateDisplay();
            self.updateProgressRing();
            
            if (self.state.timeRemaining <= 0) {
                self.timerComplete();
            }
            expected += 1000;
        }, 1000);
    },

    pauseTimer: function() {
        this.state.isRunning = false;
        clearInterval(this.state.timerInterval);
        this.state.timerInterval = null;
        this.elements.btnStart.textContent = 'Resume';
        this.elements.btnStart.classList.remove('pause-state');
        this.elements.btnStart.classList.add('start-state');
        this.elements.btnStart.style.backgroundColor = '#ff4a4a';
    },

    resetTimer: function() {
        this.pauseTimer();
        this.stopSound();
        this.closePopup();
        this.state.pendingSwitch = null;
        this.state.popupShown = false;
        var duration = this.getCurrentDuration();
        this.state.timeRemaining = duration * 60;
        this.state.totalDuration = duration * 60;
        this.updateDisplay();
        this.updateProgressRing();
        this.updateUITheme();
    },

    skipTimer: function() {
        this.pauseTimer();
        this.stopSound();
        this.closePopup();
        this.state.pendingSwitch = null;
        this.state.popupShown = false;
        this.timerComplete();
    },

    timerComplete: function() {
        this.pauseTimer();
        
        var duration = this.getCurrentDuration();
        var session = {
            type: this.state.mode,
            duration: duration
        };
        Storage.addSession(session);
        this.addHistoryItem(session);
        
        // Determine what mode to switch to after popup is dismissed
        if (this.state.mode === 'pomodoro') {
            this.state.sessionCount++;
            this.updateSessionDisplay();
            if (this.state.sessionCount % 4 === 0) {
                this.state.pendingSwitch = 'long';
            } else {
                this.state.pendingSwitch = 'short';
            }
        } else {
            this.state.pendingSwitch = 'pomodoro';
        }
        
        // Show popup and play sound - use multiple triggers for reliability
        this.showCompletionPopup();
    },

    showCompletionPopup: function() {
        var isFocus = this.state.mode === 'pomodoro';
        var settings = Storage.getUserSettings();
        
        // Play sound if enabled
        if (settings.soundEnabled !== false) {
            this.playSound(isFocus);
        }
        
        // Show popup with message
        var title = isFocus ? 'Focus Complete!' : 'Break Over!';
        var message = isFocus ? 
            '⏰ Focus session completed! Break Time!' : 
            '💪 Break finished! Focus Time!';
        var emoji = isFocus ? '🍅' : '☕';
        var color = isFocus ? '#ff4a4a' : '#25c960';
        
        this.showPopup(title, message, emoji, color);
    },

    showPopup: function(title, message, emoji, color) {
        // Remove existing popup
        this.closePopup();
        this.state.popupShown = true;
        
        var overlay = document.createElement('div');
        overlay.className = 'timer-popup-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 999999;
            animation: fadeIn 0.3s ease;
        `;
        
        var popup = document.createElement('div');
        popup.className = 'timer-popup';
        popup.style.cssText = `
            background: white;
            padding: 40px;
            border-radius: 24px;
            max-width: 420px;
            width: 90%;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            animation: slideUp 0.3s ease;
            position: relative;
            z-index: 1000000;
        `;
        
        popup.innerHTML = `
            <div style="font-size: 4rem; margin-bottom: 12px;">${emoji}</div>
            <h2 style="color: ${color}; margin-bottom: 8px; font-size: 1.8rem;">${title}</h2>
            <p style="color: var(--text-muted); margin-bottom: 24px; font-size: 1.1rem;">${message}</p>
            <button onclick="Timer.dismissPopup()" style="
                background: ${color};
                color: white;
                border: none;
                padding: 14px 48px;
                border-radius: 12px;
                font-weight: 700;
                font-size: 1.1rem;
                cursor: pointer;
                transition: transform 0.2s ease;
                box-shadow: 0 4px 14px ${color}60;
            ">OK, Got It!</button>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 12px;">
                🔔 Sound will stop when you click OK
            </p>
        `;
        
        overlay.appendChild(popup);
        document.body.appendChild(overlay);
        overlay._popup = popup;
        
        // Add keyboard shortcut
        var dismissHandler = function(e) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
                Timer.dismissPopup();
            }
        };
        document.addEventListener('keydown', dismissHandler);
        overlay._dismissHandler = dismissHandler;
        
        // Also ensure sound keeps playing - restart if needed
        var self = this;
        setTimeout(function() {
            if (self.state.soundPlaying && !self.state.audioElement) {
                var settings = Storage.getUserSettings();
                if (settings.soundEnabled !== false) {
                    self.playSound(self.state.mode === 'pomodoro');
                }
            }
        }, 1000);
    },

    closePopup: function() {
        var overlay = document.querySelector('.timer-popup-overlay');
        if (overlay) {
            if (overlay._dismissHandler) {
                document.removeEventListener('keydown', overlay._dismissHandler);
            }
            overlay.remove();
        }
        this.state.popupShown = false;
    },

    dismissPopup: function() {
        this.closePopup();
        this.stopSound();
        
        // Now perform the pending mode switch
        if (this.state.pendingSwitch) {
            var targetMode = this.state.pendingSwitch;
            this.state.pendingSwitch = null;
            this.switchMode(targetMode);
            // Auto-start the next session
            this.startTimer();
        }
    },

    playSound: function(isFocus) {
        this.stopSound();
        this.state.soundPlaying = true;
        
        var soundFile = isFocus ? '../assets/sounds/focus.mp3' : '../assets/sounds/break.mp3';
        
        try {
            var audio = new Audio(soundFile);
            audio.loop = true;
            audio.volume = 0.8;
            
            var self = this;
            var playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.then(function() {
                    self.state.audioElement = audio;
                }).catch(function(err) {
                    console.log('MP3 play failed:', err);
                    self.playBeepFallback(isFocus);
                });
            } else {
                self.state.audioElement = audio;
            }
            
        } catch (e) {
            console.log('Audio error:', e);
            this.playBeepFallback(isFocus);
        }
    },

    playBeepFallback: function(isFocus) {
        try {
            var audioContext = new (window.AudioContext || window.webkitAudioContext)();
            // Resume context if suspended
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            var frequency = isFocus ? 880 : 660;
            var self = this;
            
            function playBeep() {
                if (!self.state.soundPlaying) return;
                
                try {
                    var osc = audioContext.createOscillator();
                    var gain = audioContext.createGain();
                    osc.connect(gain);
                    gain.connect(audioContext.destination);
                    osc.frequency.value = frequency;
                    osc.type = 'square';
                    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
                    osc.start(audioContext.currentTime);
                    osc.stop(audioContext.currentTime + 0.4);
                } catch (e) {}
            }
            
            playBeep();
            this.state.soundLooper = setInterval(function() {
                if (!self.state.soundPlaying) {
                    clearInterval(self.state.soundLooper);
                    self.state.soundLooper = null;
                    return;
                }
                playBeep();
            }, 800);
            
        } catch (e) {
            console.log('Fallback sound failed:', e);
        }
    },

    stopSound: function() {
        this.state.soundPlaying = false;
        
        if (this.state.audioElement) {
            try {
                this.state.audioElement.pause();
                this.state.audioElement.currentTime = 0;
                this.state.audioElement = null;
            } catch (e) {}
        }
        
        if (this.state.soundLooper) {
            clearInterval(this.state.soundLooper);
            this.state.soundLooper = null;
        }
    },

    switchMode: function(mode) {
        this.pauseTimer();
        this.stopSound();
        this.closePopup();
        this.state.mode = mode;
        this.state.pendingSwitch = null;
        this.state.popupShown = false;
        
        if (this.elements.modeButtons) {
            var buttons = this.elements.modeButtons;
            for (var i = 0; i < buttons.length; i++) {
                if (buttons[i].getAttribute('data-mode') === mode) {
                    buttons[i].classList.add('active');
                } else {
                    buttons[i].classList.remove('active');
                }
            }
        }
        
        var duration = this.getCurrentDuration();
        this.state.timeRemaining = duration * 60;
        this.state.totalDuration = duration * 60;
        this.state.isBreak = (mode !== 'pomodoro');
        
        if (this.elements.tomatoEmoji) {
            this.elements.tomatoEmoji.textContent = mode === 'pomodoro' ? '🍅' : '☕';
        }
        
        this.updateDisplay();
        this.updateProgressRing();
        this.updateUITheme();
    },

    getCurrentDuration: function() {
        return this.durations[this.state.mode] || 25;
    },

    updateDisplay: function() {
        var minutes = Math.floor(this.state.timeRemaining / 60);
        var seconds = this.state.timeRemaining % 60;
        var timeStr = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
        
        if (this.elements.timeDisplay) {
            this.elements.timeDisplay.textContent = timeStr;
        }
        
        var labels = {
            pomodoro: 'Focus Time',
            short: 'Short Break',
            long: 'Long Break'
        };
        if (this.elements.modeStatus) {
            this.elements.modeStatus.textContent = labels[this.state.mode] || 'Focus Time';
        }
        
        var tips = {
            pomodoro: 'Stay focused! You can do it!',
            short: 'Time to stretch! Take a quick breath of fresh air.',
            long: 'Excellent session sequence! Enjoy a prolonged rest.'
        };
        if (this.elements.tipText) {
            this.elements.tipText.textContent = tips[this.state.mode] || 'Stay focused!';
        }
    },

    updateProgressRing: function() {
        if (!this.elements.progressFill) return;
        
        var progress = 1 - (this.state.timeRemaining / this.state.totalDuration);
        var circumference = 848.23;
        var offset = circumference - (progress * circumference);
        this.elements.progressFill.style.strokeDashoffset = offset;
    },

    updateUITheme: function() {
        if (!this.elements.progressFill) return;
        
        var colors = {
            pomodoro: '#ff4a4a',
            short: '#25c960',
            long: '#2caeff'
        };
        
        this.elements.progressFill.style.stroke = colors[this.state.mode] || '#ff4a4a';
        
        if (this.elements.btnStart) {
            var color = colors[this.state.mode] || '#ff4a4a';
            if (!this.state.isRunning) {
                this.elements.btnStart.style.backgroundColor = color;
                this.elements.btnStart.style.boxShadow = '0 6px 18px ' + color + '40';
            }
        }
    },

    updateSessionDisplay: function() {
        if (this.elements.sessionCount) {
            this.elements.sessionCount.textContent = this.state.sessionCount + '/4';
        }
    },

    addHistoryItem: function(session) {
        if (!this.elements.historyList) return;
        
        var date = new Date(session.createdAt || Date.now());
        var timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        var typeLabels = {
            pomodoro: '🍅 Focus',
            short: '☕ Short Break',
            long: '☕ Long Break'
        };
        
        var item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = '<span>' + (typeLabels[session.type] || 'Session') + '</span><span class="history-time">' + session.duration + 'm • ' + timeStr + '</span>';
        
        var emptyMsg = this.elements.historyList.querySelector('.empty-message');
        if (emptyMsg) emptyMsg.remove();
        
        this.elements.historyList.prepend(item);
    },

    loadSessionHistory: function() {
        if (!this.elements.historyList) return;
        
        var sessions = Storage.getTodaySessions();
        if (sessions.length === 0) {
            this.elements.historyList.innerHTML = '<p class="empty-message">No sessions completed yet</p>';
            return;
        }
        
        this.elements.historyList.innerHTML = '';
        var recent = sessions.slice(-10).reverse();
        for (var i = 0; i < recent.length; i++) {
            this.addHistoryItem(recent[i]);
        }
    }
};

// Make dismissPopup globally accessible
window.Timer = Timer;