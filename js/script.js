// Parent Alert Dashboard JavaScript
class ParentAlertDashboard {
    constructor() {
        this.alerts = [];
        this.alertIdCounter = 1;
        this.currentFilter = 'all';
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateTime();
        this.startTimeUpdates();
        this.scheduleInitialDemo();
    }

    bindEvents() {
        // Action buttons
        document.getElementById('simulateStressBtn').addEventListener('click', () => {
            this.simulateStressAlert();
        });

        document.getElementById('simulateContentBtn').addEventListener('click', () => {
            this.simulateContentAlert();
        });

        document.getElementById('clearAlertsBtn').addEventListener('click', () => {
            this.clearAllAlerts();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        document.getElementById('currentTime').textContent = timeString;
    }

    startTimeUpdates() {
        setInterval(() => this.updateTime(), 1000);
    }

    scheduleInitialDemo() {
        // Add initial demo alert after 2 seconds
        setTimeout(() => {
            this.addAlert({
                type: 'stress',
                title: 'Elevated Stress Detected',
                description: 'Emma\'s heart rate has increased above normal levels during math class. This could indicate anxiety or stress.',
                priority: 'medium',
                childName: 'Emma',
                location: 'Roosevelt Elementary School',
                icon: '💗'
            });
        }, 2000);

        // Add another demo alert after 5 seconds
        setTimeout(() => {
            this.addAlert({
                type: 'location',
                title: 'Unusual Location Pattern',
                description: 'Alex has been at the playground for 45 minutes past usual pickup time.',
                priority: 'low',
                childName: 'Alex',
                location: 'Community Park',
                icon: '📍'
            });
        }, 5000);
    }

    simulateStressAlert() {
        const stressAlerts = [
            {
                type: 'stress',
                title: 'High Stress Level Detected',
                description: 'Emma\'s biometric sensors indicate elevated stress levels. Heart rate: 120 BPM (normal: 80-90 BPM). Consider checking in with her.',
                priority: 'high',
                childName: 'Emma',
                location: 'Roosevelt Elementary School',
                icon: '💗'
            },
            {
                type: 'stress',
                title: 'Anxiety Pattern Detected',
                description: 'Alex has shown consistent stress indicators for the past 15 minutes. This may indicate anxiety or discomfort.',
                priority: 'medium',
                childName: 'Alex',
                location: 'Home',
                icon: '😰'
            }
        ];

        const randomAlert = stressAlerts[Math.floor(Math.random() * stressAlerts.length)];
        this.addAlert(randomAlert);
        this.updateOverallStatus();
    }

    simulateContentAlert() {
        const contentAlerts = [
            {
                type: 'content',
                title: 'Inappropriate Content Blocked',
                description: 'Potentially harmful content was detected and blocked on Emma\'s device. The content contained violent imagery.',
                priority: 'high',
                childName: 'Emma',
                location: 'Home WiFi Network',
                icon: '🚫'
            },
            {
                type: 'content',
                title: 'Suspicious Website Access',
                description: 'Alex attempted to access a website flagged for inappropriate content. Access was automatically denied.',
                priority: 'medium',
                childName: 'Alex',
                location: 'Home WiFi Network',
                icon: '⚠️'
            }
        ];

        const randomAlert = contentAlerts[Math.floor(Math.random() * contentAlerts.length)];
        this.addAlert(randomAlert);
        this.updateOverallStatus();
    }

    addAlert(alertData) {
        const alert = {
            id: this.alertIdCounter++,
            ...alertData,
            timestamp: new Date(),
            dismissed: false
        };

        this.alerts.unshift(alert);
        this.renderAlerts();
        this.updateAlertStats();
        this.showNotification(`New ${alert.priority} priority alert: ${alert.title}`);

        // Add shake animation to alert summary card
        const alertSummaryCard = document.querySelector('.alert-summary-card');
        alertSummaryCard.classList.add('shake');
        setTimeout(() => alertSummaryCard.classList.remove('shake'), 500);
    }

    dismissAlert(alertId) {
        const alertIndex = this.alerts.findIndex(alert => alert.id === alertId);
        if (alertIndex !== -1) {
            const alertElement = document.querySelector(`[data-alert-id="${alertId}"]`);
            if (alertElement) {
                alertElement.style.animation = 'slideOut 0.3s ease-in forwards';
                setTimeout(() => {
                    this.alerts.splice(alertIndex, 1);
                    this.renderAlerts();
                    this.updateAlertStats();
                    this.updateOverallStatus();
                }, 300);
            }
        }
    }

    clearAllAlerts() {
        if (this.alerts.length === 0) {
            this.showNotification('No alerts to clear!');
            return;
        }

        const alertsContainer = document.getElementById('alertsContainer');
        const alertCards = alertsContainer.querySelectorAll('.alert-card');
        
        alertCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.animation = 'slideOut 0.3s ease-in forwards';
            }, index * 100);
        });

        setTimeout(() => {
            this.alerts = [];
            this.renderAlerts();
            this.updateAlertStats();
            this.updateOverallStatus();
            this.showNotification('All alerts cleared successfully!');
        }, alertCards.length * 100 + 300);
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.renderAlerts();
    }

    getFilteredAlerts() {
        if (this.currentFilter === 'all') {
            return this.alerts;
        }
        return this.alerts.filter(alert => alert.priority === this.currentFilter);
    }

    renderAlerts() {
        const alertsContainer = document.getElementById('alertsContainer');
        const filteredAlerts = this.getFilteredAlerts();
        
        if (filteredAlerts.length === 0) {
            alertsContainer.innerHTML = `
                <div class="no-alerts" id="noAlertsMessage">
                    <div class="no-alerts-icon">✅</div>
                    <h3>All Clear!</h3>
                    <p>No ${this.currentFilter === 'all' ? 'active' : this.currentFilter + ' priority'} alerts. Your children are safe and secure.</p>
                </div>
            `;
            return;
        }

        alertsContainer.innerHTML = filteredAlerts.map(alert => this.createAlertHTML(alert)).join('');
        
        // Bind dismiss events
        alertsContainer.querySelectorAll('.alert-btn.dismiss').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const alertId = parseInt(e.target.closest('.alert-card').dataset.alertId);
                this.dismissAlert(alertId);
            });
        });
    }

    createAlertHTML(alert) {
        const timeAgo = this.getTimeAgo(alert.timestamp);
        
        return `
            <div class="alert-card ${alert.priority}" data-alert-id="${alert.id}">
                <div class="alert-header">
                    <div class="alert-info">
                        <div class="alert-title">
                            <span>${alert.icon}</span>
                            ${alert.title}
                        </div>
                        <div class="alert-meta">
                            <span>👤 ${alert.childName}</span>
                            <span>📍 ${alert.location}</span>
                            <span>🕒 ${timeAgo}</span>
                        </div>
                    </div>
                    <div class="alert-priority ${alert.priority}">${alert.priority}</div>
                </div>
                <div class="alert-description">
                    ${alert.description}
                </div>
                <div class="alert-actions">
                    <button class="alert-btn">View Details</button>
                    <button class="alert-btn">Take Action</button>
                    <button class="alert-btn dismiss">Dismiss</button>
                </div>
            </div>
        `;
    }

    updateAlertStats() {
        const totalAlerts = this.alerts.length;
        const highAlerts = this.alerts.filter(alert => alert.priority === 'high').length;
        const mediumAlerts = this.alerts.filter(alert => alert.priority === 'medium').length;
        const lowAlerts = this.alerts.filter(alert => alert.priority === 'low').length;

        document.getElementById('alertCount').querySelector('.count').textContent = totalAlerts;
        document.getElementById('highAlerts').textContent = highAlerts;
        document.getElementById('mediumAlerts').textContent = mediumAlerts;
        document.getElementById('lowAlerts').textContent = lowAlerts;
    }

    updateOverallStatus() {
        const statusIndicator = document.getElementById('overallStatus');
        const highAlerts = this.alerts.filter(alert => alert.priority === 'high').length;
        const mediumAlerts = this.alerts.filter(alert => alert.priority === 'medium').length;

        if (highAlerts > 0) {
            statusIndicator.className = 'status-indicator status-danger';
            statusIndicator.innerHTML = '<span class="status-dot"></span>High Alert';
        } else if (mediumAlerts > 0) {
            statusIndicator.className = 'status-indicator status-warning';
            statusIndicator.innerHTML = '<span class="status-dot"></span>Monitoring';
        } else {
            statusIndicator.className = 'status-indicator status-safe';
            statusIndicator.innerHTML = '<span class="status-dot"></span>Safe';
        }
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - timestamp) / 1000);
        
        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }
    }

    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 5rem;
            right: 1rem;
            background: linear-gradient(135deg, var(--primary-color), #3b5bff);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideInFromRight 0.3s ease-out;
            max-width: 300px;
            font-size: 0.875rem;
            font-weight: 500;
        `;

        // Add slide in animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInFromRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            @keyframes slideOutToRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
            @keyframes slideOut {
                from {
                    opacity: 1;
                    transform: translateY(0);
                    max-height: 200px;
                }
                to {
                    opacity: 0;
                    transform: translateY(-20px);
                    max-height: 0;
                }
            }
            .status-indicator.status-danger {
                background-color: rgba(255, 77, 109, 0.1);
                color: var(--danger-color);
            }
            .status-indicator.status-warning {
                background-color: rgba(255, 149, 0, 0.1);
                color: var(--warning-color);
            }
        `;
        
        if (!document.querySelector('#dynamic-styles')) {
            style.id = 'dynamic-styles';
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutToRight 0.3s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ParentAlertDashboard();
});

// Add some demo interactivity for presentation
document.addEventListener('keydown', (e) => {
    // Press 'S' to simulate stress alert
    if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.altKey) {
        document.getElementById('simulateStressBtn').click();
    }
    // Press 'C' to simulate content alert
    if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.altKey) {
        document.getElementById('simulateContentBtn').click();
    }
    // Press 'X' to clear all alerts
    if (e.key.toLowerCase() === 'x' && !e.ctrlKey && !e.altKey) {
        document.getElementById('clearAlertsBtn').click();
    }
});

// Add hover effects for better presentation
document.addEventListener('mouseover', (e) => {
    if (e.target.closest('.child-item')) {
        e.target.closest('.child-item').style.transform = 'translateX(8px)';
    }
});

document.addEventListener('mouseout', (e) => {
    if (e.target.closest('.child-item')) {
        e.target.closest('.child-item').style.transform = 'translateX(0)';
    }
});