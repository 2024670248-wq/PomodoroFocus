/**
 * Feedback Module - Handles emoji-based user feedback
 * Fixed to work with new storage system
 */

document.addEventListener('DOMContentLoaded', function() {
    Feedback.init();
});

var Feedback = {
    elements: {},
    selectedRating: null,

    init: function() {
        this.cacheElements();
        this.setupEventListeners();
        this.renderFeedback();
    },

    cacheElements: function() {
        this.elements = {
            emojiOptions: document.querySelectorAll('.emoji-option'),
            feedbackComment: document.getElementById('feedbackComment'),
            submitBtn: document.getElementById('submitFeedbackBtn'),
            feedbackList: document.getElementById('feedbackList')
        };
    },

    setupEventListeners: function() {
        // Emoji selection
        if (this.elements.emojiOptions) {
            var options = this.elements.emojiOptions;
            for (var i = 0; i < options.length; i++) {
                options[i].addEventListener('click', function() {
                    var allOptions = Feedback.elements.emojiOptions;
                    for (var j = 0; j < allOptions.length; j++) {
                        allOptions[j].classList.remove('selected');
                    }
                    this.classList.add('selected');
                    Feedback.selectedRating = parseInt(this.getAttribute('data-rating'));
                });
            }
        }

        // Submit feedback
        if (this.elements.submitBtn) {
            this.elements.submitBtn.addEventListener('click', function() {
                Feedback.submitFeedback();
            });
        }

        // Ctrl+Enter for comment
        if (this.elements.feedbackComment) {
            this.elements.feedbackComment.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && e.ctrlKey) {
                    Feedback.submitFeedback();
                }
            });
        }
    },

    submitFeedback: function() {
        var comment = this.elements.feedbackComment ? this.elements.feedbackComment.value.trim() : '';
        
        if (!this.selectedRating) {
            alert('Please select an emoji rating!');
            return;
        }

        var feedbackData = {
            rating: this.selectedRating,
            comment: comment || ''
        };

        // Save using new storage
        Storage.addFeedback(feedbackData);
        
        // Reset form
        this.selectedRating = null;
        var options = this.elements.emojiOptions;
        for (var i = 0; i < options.length; i++) {
            options[i].classList.remove('selected');
        }
        if (this.elements.feedbackComment) {
            this.elements.feedbackComment.value = '';
        }

        this.renderFeedback();
        alert('Thank you for your feedback! 💖');
    },

    renderFeedback: function() {
        var list = this.elements.feedbackList;
        if (!list) return;

        var feedbacks = Storage.getUserFeedback();
        
        if (feedbacks.length === 0) {
            list.innerHTML = '<p class="empty-message">No feedback yet. Be the first!</p>';
            return;
        }

        var emojis = {
            5: '😍',
            4: '😊',
            3: '😐',
            2: '😕',
            1: '😞'
        };

        list.innerHTML = '';
        for (var i = feedbacks.length - 1; i >= 0; i--) {
            var feedback = feedbacks[i];
            var div = document.createElement('div');
            div.className = 'feedback-item';
            
            var date = new Date(feedback.createdAt);
            var dateStr = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            
            div.innerHTML = 
                '<div>' +
                    '<span class="feedback-emoji">' + (emojis[feedback.rating] || '😐') + '</span>' +
                    '<span class="feedback-date">' + dateStr + '</span>' +
                '</div>' +
                (feedback.comment ? '<div class="feedback-comment">' + this.escapeHtml(feedback.comment) + '</div>' : '');
            
            list.appendChild(div);
        }
    },

    escapeHtml: function(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};