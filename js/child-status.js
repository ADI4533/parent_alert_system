class ChildStatusPage {
    constructor() {
        this.init();
        this.currentChild = 'all';
        this.updateInterval = null;
    }

    init() {
        this.bindEvents();
        this.setupResponsiveBehavior();
        this.loadChildData();
        this.startRealTimeUpdates();
    }

    bindEvents() {
        // Child selector
        const childSelect = document.getElementById('child-select');
        if (childSelect) {
            childSelect.addEventListener('change', (e) => {
                this.currentChild = e.target.value;
                this.loadChildData(e.target.value);
            });
        }

        // Metric cards click events
        document.querySelectorAll('.metric-card').forEach(card => {
            card.addEventListener('click', (e) => {
                this.showMetricDetails(e.currentTarget);
            });
        });

        // Timeline item interactions
        document.querySelectorAll('.timeline-item').forEach(item => {
            item.addEventListener('click', (e) => {
                this.showActivityDetails(e.currentTarget);
            });
        });

        // Responsive behavior
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Touch gestures for mobile
        this.setupTouchGestures();
    }

    loadChildData(childId = 'all') {
        // Simulate loading with animation
        const childProfile = document.querySelector('.child-profile');
        const activityTimeline = document.querySelector('.activity-timeline');
        
        if (childProfile) {
            childProfile.style.opacity = '0.5';
        }
        if (activityTimeline) {
            activityTimeline.style.opacity = '0.5';
        }

        // Simulate API call delay
        setTimeout(() => {
            this.updateChildProfile(childId);
            this.updateActivityTimeline(childId);
            
            if (childProfile) {
                childProfile.style.opacity = '1';
                childProfile.style.animation = 'fadeInUp 0.3s ease-out';
            }
            if (activityTimeline) {
                activityTimeline.style.opacity = '1';
                activityTimeline.style.animation = 'fadeInUp 0.3s ease-out';
            }

            setTimeout(() => {
                if (childProfile) childProfile.style.animation = '';
                if (activityTimeline) activityTimeline.style.animation = '';
            }, 300);
        }, 500);
    }

    updateChildProfile(childId) {
        const childData = this.getChildData(childId);
        const profileHeader = document.querySelector('.profile-header');
        const statusMetrics = document.querySelector('.status-metrics');

        if (profileHeader) {
            const childAvatar = profileHeader.querySelector('.child-avatar');
            const childInfo = profileHeader.querySelector('.child-info h3');
            const childDetails = profileHeader.querySelector('.child-info p');

            if (childAvatar) childAvatar.textContent = childData.avatar;
            if (childInfo) childInfo.textContent = childData.name;
            if (childDetails) childDetails.textContent = `Age: ${childData.age} • Grade: ${childData.grade}`;
        }

        if (statusMetrics) {
            const metrics = statusMetrics.querySelectorAll('.metric-card');
            metrics.forEach((metric, index) => {
                const metricInfo = metric.querySelector('.metric-info p');
                if (metricInfo) {
                    metricInfo.textContent = childData.metrics[index].value;
                }
            });
        }
    }

    updateActivityTimeline(childId) {
        const timeline = document.querySelector('.timeline');
        if (!timeline) return;

        const activities = this.getActivityData(childId);
        timeline.innerHTML = '';

        activities.forEach(activity => {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.innerHTML = `
                <div class="timeline-time">${activity.time}</div>
                <div class="timeline-content">
                    <p>${activity.description}</p>
                    <span class="timeline-duration">${activity.duration}</span>
                </div>
            `;

            // Add click event
            timelineItem.addEventListener('click', () => {
                this.showActivityDetails(timelineItem);
            });

            timeline.appendChild(timelineItem);
        });
    }

    getChildData(childId) {
        const children = {
            'emma': {
                name: 'Emma',
                age: 10,
                grade: 5,
                avatar: '👧',
                metrics: [
                    { type: 'Mood', value: 'Happy' },
                    { type: 'Screen Time', value: '1h 25m today' },
                    { type: 'Location', value: 'School' },
                    { type: 'Heart Rate', value: '78 BPM' }
                ]
            },
            'alex': {
                name: 'Alex',
                age: 8,
                grade: 3,
                avatar: '👦',
                metrics: [
                    { type: 'Mood', value: 'Calm' },
                    { type: 'Screen Time', value: '45m today' },
                    { type: 'Location', value: 'Home' },
                    { type: 'Heart Rate', value: '82 BPM' }
                ]
            },
            'all': {
                name: 'All Children',
                age: 'Multiple',
                grade: 'Various',
                avatar: '👨‍👩‍👧‍👦',
                metrics: [
                    { type: 'Overall Mood', value: 'Good' },
                    { type: 'Total Screen Time', value: '2h 10m today' },
                    { type: 'Locations', value: 'School & Home' },
                    { type: 'Avg Heart Rate', value: '80 BPM' }
                ]
            }
        };

        return children[childId] || children['all'];
    }

    getActivityData(childId) {
        const activities = {
            'emma': [
                { time: '2:30 PM', description: 'Completed math homework', duration: '45 mins' },
                { time: '3:15 PM', description: 'Played educational game', duration: '30 mins' },
                { time: '4:00 PM', description: 'Reading time', duration: '20 mins' },
                { time: '4:30 PM', description: 'Outdoor play', duration: '1 hour' }
            ],
            'alex': [
                { time: '2:00 PM', description: 'Art class', duration: '1 hour' },
                { time: '3:15 PM', description: 'Snack time', duration: '15 mins' },
                { time: '3:45 PM', description: 'Building blocks', duration: '45 mins' },
                { time: '4:30 PM', description: 'Family time', duration: '30 mins' }
            ],
            'all': [
                { time: '2:00 PM', description: 'Emma: Math homework, Alex: Art class', duration: '1 hour' },
                { time: '3:15 PM', description: 'Both: Educational activities', duration: '30 mins' },
                { time: '4:00 PM', description: 'Emma: Reading, Alex: Building', duration: '45 mins' },
                { time: '4:30 PM', description: 'Family activities', duration: '1 hour' }
            ]
        };

        return activities[childId] || activities['all'];
    }

    showMetricDetails(metricCard) {
        const metricType = metricCard.querySelector('h4').textContent;
        const metricValue = metricCard.querySelector('p').textContent;
        
        this.showNotification(`${metricType}: ${metricValue}`, 'info');
        
        // Add visual feedback
        metricCard.style.transform = 'scale(0.95)';
        setTimeout(() => {
            metricCard.style.transform = '';
        }, 200);
    }

    showActivityDetails(timelineItem) {
        const time = timelineItem.querySelector('.timeline-time').textContent;
        const description = timelineItem.querySelector('p').textContent;
        const duration = timelineItem.querySelector('.timeline-duration').textContent;
        
        this.showNotification(`${time} - ${description} (${duration})`, 'info');
        
        // Add visual feedback
        timelineItem.style.background = 'rgba(79, 140, 255, 0.1)';
        setTimeout(() => {
            timelineItem.style.background = '';
        }, 500);
    }

    startRealTimeUpdates() {
        // Update data every 30 seconds
        this.updateInterval = setInterval(() => {
            this.loadChildData(this.currentChild);
        }, 30000);
    }

    setupResponsiveBehavior() {
        if (window.innerWidth <= 768) {
            this.setupMobileLayout();
        }
    }

    setupMobileLayout() {
        const childSelector = document.querySelector('.child-selector');
        if (childSelector) {
            childSelector.style.width = '100%';
        }

        const metricCards = document.querySelectorAll('.metric-card');
        metricCards.forEach(card => {
            card.style.cursor = 'pointer';
        });
    }

    setupTouchGestures() {
        let startX = 0;
        let startY = 0;
        let isSwiping = false;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            isSwiping = false;
        });

        document.addEventListener('touchmove', (e) => {
            if (!startX || !startY) return;

            const diffX = startX - e.touches[0].clientX;
            const diffY = startY - e.touches[0].clientY;

            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                isSwiping = true;
                e.preventDefault();
            }
        });

        document.addEventListener('touchend', (e) => {
            if (!isSwiping) return;

            const diffX = startX - e.changedTouches[0].clientX;
            
            if (Math.abs(diffX) > 100) {
                // Swipe detected - could be used for navigation
                console.log('Swipe detected:', diffX > 0 ? 'left' : 'right');
            }

            startX = 0;
            startY = 0;
            isSwiping = false;
        });
    }

    handleResize() {
        if (window.innerWidth <= 768) {
            this.setupMobileLayout();
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? 'var(--success-color)' : 'var(--primary-color)'};
            color: white;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideInFromTop 0.3s ease-out;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideInFromTop 0.3s ease-out reverse';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.childStatusPage = new ChildStatusPage();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.childStatusPage) {
        window.childStatusPage.destroy();
    }
});
