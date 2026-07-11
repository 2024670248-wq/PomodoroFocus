/**
 * Reports Module - Generates comprehensive productivity reports
 * Daily, weekly, and monthly statistics with visual charts
 */

document.addEventListener('DOMContentLoaded', function() {
    Reports.init();
});

var Reports = {
    elements: {},
    currentPeriod: 'daily',

    init: function() {
        this.cacheElements();
        this.setupEventListeners();
        this.generateReport('weekly'); // Default to weekly view
    },

    cacheElements: function() {
        this.elements = {
            tabs: document.querySelectorAll('.report-tab'),
            metric1Title: document.getElementById('metric1Title'),
            metric1Value: document.getElementById('metric1Value'),
            metric1Trend: document.getElementById('metric1Trend'),
            metric2Title: document.getElementById('metric2Title'),
            metric2Value: document.getElementById('metric2Value'),
            metric2Trend: document.getElementById('metric2Trend'),
            metric3Title: document.getElementById('metric3Title'),
            metric3Value: document.getElementById('metric3Value'),
            metric3Trend: document.getElementById('metric3Trend'),
            metric4Title: document.getElementById('metric4Title'),
            metric4Value: document.getElementById('metric4Value'),
            metric4Trend: document.getElementById('metric4Trend'),
            chartTitle: document.getElementById('chartTitle'),
            chartContainer: document.querySelector('.chart-container'),
            chartLabels: document.getElementById('chartLabels'),
            progressRing: document.getElementById('reportProgressRing'),
            progressPercent: document.getElementById('reportProgressPercent'),
            progressText: document.getElementById('reportProgressText'),
            progressMessage: document.getElementById('reportProgressMessage')
        };
    },

    setupEventListeners: function() {
        if (this.elements.tabs) {
            var tabs = this.elements.tabs;
            for (var i = 0; i < tabs.length; i++) {
                tabs[i].addEventListener('click', function() {
                    var allTabs = Reports.elements.tabs;
                    for (var j = 0; j < allTabs.length; j++) {
                        allTabs[j].classList.remove('active');
                    }
                    this.classList.add('active');
                    Reports.currentPeriod = this.getAttribute('data-period');
                    Reports.generateReport(Reports.currentPeriod);
                });
            }
        }
    },

    generateReport: function(period) {
        switch (period) {
            case 'daily':
                this.generateDailyReport();
                break;
            case 'weekly':
                this.generateWeeklyReport();
                break;
            case 'monthly':
                this.generateMonthlyReport();
                break;
        }
    },

    generateDailyReport: function() {
        var tasks = Storage.getTaskStats();
        var sessions = Storage.getTodaySessions();
        var todayMinutes = sessions.reduce(function(sum, s) { return sum + s.duration; }, 0);
        var totalTasks = tasks.total;
        var completed = tasks.completed;
        var pending = tasks.pending;
        
        // Update metrics
        this.updateMetric(1, 'Completed Tasks', completed, pending + ' pending');
        this.updateMetric(2, 'Focus Sessions', sessions.length, todayMinutes > 0 ? todayMinutes + 'm today' : 'Start focusing!');
        this.updateMetric(3, 'Today\'s Time', todayMinutes + 'm', sessions.length + ' sessions');
        
        var productivity = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
        this.updateMetric(4, 'Productivity', productivity + '%', productivity > 70 ? 'Excellent! 🔥' : 'Keep improving!');

        // Update chart with daily data (hourly)
        this.updateDailyChart(sessions);
        
        // Update progress ring
        this.updateProgressRing(completed, totalTasks);
        
        // Update chart title
        if (this.elements.chartTitle) {
            this.elements.chartTitle.textContent = 'Today\'s Focus Time';
        }
    },

    generateWeeklyReport: function() {
        var tasks = Storage.getTaskStats();
        var weekSessions = Storage.getWeekSessions();
        var weekMinutes = weekSessions.reduce(function(sum, s) { return sum + s.duration; }, 0);
        var totalTasks = tasks.total;
        var completed = tasks.completed;
        var pending = tasks.pending;
        var weekHours = Math.round(weekMinutes / 60);
        
        // Get weekly stats
        var weeklyData = Storage.getWeeklyStats();
        var totalWeeklyMinutes = weeklyData.reduce(function(a, b) { return a + b; }, 0);
        
        this.updateMetric(1, 'Weekly Tasks', completed, pending + ' pending');
        this.updateMetric(2, 'Weekly Sessions', weekSessions.length, weekHours + 'h ' + (weekMinutes % 60) + 'm total');
        this.updateMetric(3, 'Weekly Time', weekMinutes + 'm', weekHours + 'h total');
        
        var productivity = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
        var trend = productivity > 70 ? 'Great week! 🔥' : 'Aim higher!';
        if (productivity === 0 && totalTasks === 0) trend = 'Complete some tasks!';
        this.updateMetric(4, 'Productivity', productivity + '%', trend);

        // Update weekly chart
        this.updateWeeklyChart(weeklyData);
        
        if (this.elements.chartTitle) {
            this.elements.chartTitle.textContent = 'Weekly Focus Time';
        }
        
        this.updateProgressRing(completed, totalTasks);
    },

    generateMonthlyReport: function() {
        var tasks = Storage.getTaskStats();
        var monthSessions = Storage.getMonthSessions();
        var monthMinutes = monthSessions.reduce(function(sum, s) { return sum + s.duration; }, 0);
        var totalTasks = tasks.total;
        var completed = tasks.completed;
        var pending = tasks.pending;
        var monthHours = Math.round(monthMinutes / 60);
        
        // Calculate achievements
        var achievements = [];
        if (completed >= 20) achievements.push('🏆 20+ tasks completed');
        if (monthSessions.length >= 30) achievements.push('🎯 30+ focus sessions');
        if (monthHours >= 10) achievements.push('⭐ 10+ hours studied');
        if (totalTasks > 0 && completed / totalTasks > 0.8) achievements.push('💪 80% completion rate');
        
        this.updateMetric(1, 'Monthly Tasks', completed, pending + ' pending');
        this.updateMetric(2, 'Monthly Sessions', monthSessions.length, monthHours + 'h total study');
        this.updateMetric(3, 'Monthly Hours', monthHours + 'h', monthMinutes + 'm total');
        
        var productivity = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
        var achievementText = achievements.length > 0 ? achievements.join(' • ') : 'Keep building!';
        this.updateMetric(4, 'Productivity', productivity + '%', achievementText);

        // Update monthly chart
        this.updateMonthlyChart(monthSessions);
        
        if (this.elements.chartTitle) {
            this.elements.chartTitle.textContent = 'Monthly Overview';
        }
        
        this.updateProgressRing(completed, totalTasks);
    },

    updateMetric: function(index, title, value, trend) {
        var titleEl = document.getElementById('metric' + index + 'Title');
        var valueEl = document.getElementById('metric' + index + 'Value');
        var trendEl = document.getElementById('metric' + index + 'Trend');
        
        if (titleEl) titleEl.textContent = title;
        if (valueEl) {
            if (typeof value === 'string' && (value.indexOf('m') > -1 || value.indexOf('h') > -1)) {
                valueEl.innerHTML = value;
            } else {
                valueEl.textContent = value;
            }
        }
        if (trendEl) {
            trendEl.textContent = trend;
            if (trend.indexOf('🔥') > -1 || trend.indexOf('Excellent') > -1 || trend.indexOf('Great') > -1 || trend.indexOf('🏆') > -1) {
                trendEl.className = 'metric-trend fire';
            } else if (trend.indexOf('pending') > -1 || trend.indexOf('remaining') > -1 || trend.indexOf('Complete') > -1) {
                trendEl.className = 'metric-trend';
            } else {
                trendEl.className = 'metric-trend up';
            }
        }
    },

    updateDailyChart: function(sessions) {
        var container = this.elements.chartContainer;
        if (!container) return;
        
        // Show sessions by hour (0-23) - but only show hours with activity
        var hourData = {};
        for (var i = 0; i < sessions.length; i++) {
            var hour = new Date(sessions[i].createdAt).getHours();
            if (hourData[hour]) {
                hourData[hour] += sessions[i].duration;
            } else {
                hourData[hour] = sessions[i].duration;
            }
        }
        
        var hours = [];
        var maxHour = 0;
        for (var i = 0; i < 24; i++) {
            hours[i] = hourData[i] || 0;
            if (hours[i] > maxHour) maxHour = hours[i];
        }
        if (maxHour === 0) maxHour = 1;
        
        var bars = container.querySelectorAll('.chart-bar');
        var labels = this.elements.chartLabels;
        
        // Show only active hours or 24 hours if data exists
        var activeHours = hours.filter(function(h) { return h > 0; }).length;
        
        if (bars.length > 0) {
            var displayCount = Math.max(activeHours, 7);
            for (var i = 0; i < bars.length; i++) {
                if (i < 24) {
                    var height = (hours[i] / maxHour) * 100;
                    bars[i].style.height = Math.max(height, 4) + '%';
                    bars[i].title = i + ':00 • ' + hours[i] + 'm';
                    bars[i].style.display = 'block';
                } else {
                    bars[i].style.display = 'none';
                }
            }
        }
        
        if (labels) {
            var labelSpans = labels.querySelectorAll('span');
            var displayCount2 = Math.max(activeHours, 7);
            for (var i = 0; i < labelSpans.length && i < 24; i++) {
                if (i < displayCount2) {
                    labelSpans[i].textContent = i + ':00';
                    labelSpans[i].style.display = 'inline';
                } else {
                    labelSpans[i].style.display = 'none';
                }
            }
        }
    },

    updateWeeklyChart: function(weeklyData) {
        var container = this.elements.chartContainer;
        if (!container) return;
        
        var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        var max = Math.max.apply(null, weeklyData);
        if (max === 0) max = 1;
        
        var bars = container.querySelectorAll('.chart-bar');
        var labels = this.elements.chartLabels;
        
        if (bars.length > 0) {
            for (var i = 0; i < bars.length && i < 7; i++) {
                var height = (weeklyData[i] / max) * 100;
                bars[i].style.height = Math.max(height, 4) + '%';
                bars[i].title = days[i] + ' • ' + weeklyData[i] + 'm';
                bars[i].style.display = 'block';
            }
            // Hide remaining bars
            for (var i = 7; i < bars.length; i++) {
                bars[i].style.display = 'none';
            }
        }
        
        if (labels) {
            var labelSpans = labels.querySelectorAll('span');
            for (var i = 0; i < labelSpans.length && i < 7; i++) {
                labelSpans[i].textContent = days[i];
                labelSpans[i].style.display = 'inline';
            }
            // Hide remaining labels
            for (var i = 7; i < labelSpans.length; i++) {
                labelSpans[i].style.display = 'none';
            }
        }
    },

    updateMonthlyChart: function(sessions) {
        var container = this.elements.chartContainer;
        if (!container) return;
        
        var weekData = {};
        for (var i = 0; i < sessions.length; i++) {
            var date = new Date(sessions[i].createdAt);
            var week = Math.floor((date.getDate() - 1) / 7);
            if (weekData[week]) {
                weekData[week] += sessions[i].duration;
            } else {
                weekData[week] = sessions[i].duration;
            }
        }
        
        var weeks = [];
        for (var i = 0; i < 5; i++) {
            weeks[i] = weekData[i] || 0;
        }
        var max = Math.max.apply(null, weeks);
        if (max === 0) max = 1;
        
        var bars = container.querySelectorAll('.chart-bar');
        var labels = this.elements.chartLabels;
        
        if (bars.length > 0) {
            for (var i = 0; i < bars.length && i < 5; i++) {
                var height = (weeks[i] / max) * 100;
                bars[i].style.height = Math.max(height, 4) + '%';
                bars[i].title = 'Week ' + (i+1) + ' • ' + weeks[i] + 'm';
                bars[i].style.display = 'block';
            }
            for (var i = 5; i < bars.length; i++) {
                bars[i].style.display = 'none';
            }
        }
        
        if (labels) {
            var labelSpans = labels.querySelectorAll('span');
            for (var i = 0; i < labelSpans.length && i < 5; i++) {
                labelSpans[i].textContent = 'W' + (i+1);
                labelSpans[i].style.display = 'inline';
            }
            for (var i = 5; i < labelSpans.length; i++) {
                labelSpans[i].style.display = 'none';
            }
        }
    },

    updateProgressRing: function(completed, total) {
        var ring = this.elements.progressRing;
        var percentEl = this.elements.progressPercent;
        var textEl = this.elements.progressText;
        var messageEl = this.elements.progressMessage;
        
        var percent = total > 0 ? (completed / total) * 100 : 0;
        var circumference = 596.9;
        var offset = circumference - ((percent / 100) * circumference);
        
        if (ring) {
            ring.style.strokeDashoffset = offset;
            var colors = ['#ff4a4a', '#ffaa2c', '#25c960', '#635bff'];
            var color = colors[0];
            if (percent > 25) color = colors[1];
            if (percent > 50) color = colors[2];
            if (percent > 75) color = colors[3];
            ring.style.stroke = color;
        }
        
        if (percentEl) {
            percentEl.textContent = Math.round(percent) + '%';
        }
        
        if (textEl) {
            textEl.textContent = completed + ' / ' + total + ' tasks';
        }
        
        if (messageEl) {
            if (total === 0) {
                messageEl.textContent = 'Add some tasks to track progress!';
            } else if (percent === 100) {
                messageEl.textContent = '🎉 All tasks completed! Amazing!';
            } else if (percent > 75) {
                messageEl.textContent = '🌟 Almost there! Keep going!';
            } else if (percent > 50) {
                messageEl.textContent = '💪 Making great progress!';
            } else if (percent > 25) {
                messageEl.textContent = '📈 Good start! Keep it up!';
            } else {
                messageEl.textContent = '🚀 Start completing your tasks!';
            }
        }
    }
};