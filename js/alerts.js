class AlertsPage {
    constructor() {
        this.alerts = [];
        this.filteredAlerts = [];
        this.currentPage = 1;
        this.itemsPerPage = 5;
        this.currentFilter = 'all';
        this.updateInterval = null;
        this.socket = null;
        this.init();
    }

    init() {
        this.loadSampleData();
        this.setupResponsiveBehavior();
        this.bindEvents();
        this.renderAlerts();
        this.setupSocket();
    }

    loadSampleData() {
        // We will receive data from the server, so we just initialize empty arrays.
        this.alerts = [];
        this.filteredAlerts = [];
    }

    setupSocket() {
        this.socket = io();

        this.socket.on('connect', () => {
            console.log('Connected to server');
        });

        this.socket.on('alert', (newAlert) => {
            console.log('New alert received:', newAlert);
            // Add a timestamp if the server doesn't provide one
            if (!newAlert.timestamp) {
                newAlert.timestamp = new Date();
            }
            this.alerts.unshift(newAlert); // Add to the beginning of the list
            this.applyFilter(this.currentFilter); // Re-apply current filter to update the view
            this.showNotification(`New ${newAlert.priority} priority alert received!`, 'info');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
        });
    }

    renderAlerts() {
        const container = document.getElementById('alertsContainer');
        if (!container) return;

        container.innerHTML = '';
        
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const paginatedAlerts = this.filteredAlerts.slice(startIndex, startIndex + this.itemsPerPage);
        
        if (paginatedAlerts.length === 0) {
            container.innerHTML = `
                <div class="no-alerts">
                    <div class="no-alerts-icon">✅</div>
                    <h3>No Alerts Found</h3>
                    <p>No alerts match your current filter criteria.</p>
                </div>
            `;
            return;
        }
        
        paginatedAlerts.forEach(alert => {
            const alertEl = this.createAlertElement(alert);
            container.appendChild(alertEl);
        });
        
        this.updatePagination();
        this.updateAlertStats();
    }

    createAlertElement(alert) {
        const alertEl = document.createElement('div');
        alertEl.className = `alert-card ${alert.priority}`;
        alertEl.innerHTML = `
            <div class="alert-header">
                <div class="alert-priority ${alert.priority}">${alert.priority.toUpperCase()}</div>
                <div class="alert-time">${this.formatTimestamp(alert.timestamp)}</div>
            </div>
            <div class="alert-info">
                <h3 class="alert-title">${alert.title}</h3>
                <p class="alert-description">${alert.description}</p>
                <div class="alert-meta">
                    <span class="alert-child">👤 ${alert.child}</span>
                    <span class="alert-location">📍 ${alert.location}</span>
                </div>
            </div>
            <div class="alert-actions">
                <span class="alert-status ${alert.status}">${alert.status}</span>
                <button class="alert-btn view-details" data-alert-id="${alert.id}">View Details</button>
                ${alert.status === 'pending' ? `<button class="alert-btn dismiss" data-alert-id="${alert.id}">Dismiss</button>` : ''}
            </div>
        `;

        // Add click events
        const viewBtn = alertEl.querySelector('.view-details');
        const dismissBtn = alertEl.querySelector('.dismiss');
        
        if (viewBtn) {
            viewBtn.addEventListener('click', () => this.showAlertDetails(alert));
        }
        
        if (dismissBtn) {
            dismissBtn.addEventListener('click', () => this.dismissAlert(alert.id));
        }

        // Add hover effects for mobile
        alertEl.addEventListener('touchstart', () => {
            alertEl.style.transform = 'scale(0.98)';
        });

        alertEl.addEventListener('touchend', () => {
            setTimeout(() => {
                alertEl.style.transform = '';
            }, 150);
        });

        return alertEl;
    }

    formatTimestamp(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) {
            return `${minutes}m ago`;
        } else if (hours < 24) {
            return `${hours}h ago`;
        } else {
            return `${days}d ago`;
        }
    }

    bindEvents() {
        // Pagination
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.currentPage > 1) {
                    this.currentPage--;
                    this.renderAlerts();
                    this.scrollToTop();
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (this.currentPage < Math.ceil(this.filteredAlerts.length / this.itemsPerPage)) {
                    this.currentPage++;
                    this.renderAlerts();
                    this.scrollToTop();
                }
            });
        }
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.applyFilter(filter);
            });
        });

        // Date range filter
        const dateRange = document.getElementById('date-range');
        if (dateRange) {
            dateRange.addEventListener('change', (e) => {
                this.applyDateFilter(e.target.value);
            });
        }

        // Export button
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportAlerts();
            });
        }

        // Responsive behavior
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Touch gestures
        this.setupTouchGestures();
    }

    applyFilter(filter) {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.currentFilter = filter;
        this.currentPage = 1;
        
        if (filter === 'all') {
            this.filteredAlerts = [...this.alerts];
        } else {
            this.filteredAlerts = this.alerts.filter(alert => alert.priority === filter);
        }
        
        this.renderAlerts();
    }

    applyDateFilter(range) {
        const now = new Date();
        let cutoffDate;
        
        switch (range) {
            case 'Last 24 hours':
                cutoffDate = new Date(now - 86400000);
                break;
            case 'Last 7 days':
                cutoffDate = new Date(now - 7 * 86400000);
                break;
            case 'Last 30 days':
                cutoffDate = new Date(now - 30 * 86400000);
                break;
            default:
                cutoffDate = new Date(0);
        }
        
        this.filteredAlerts = this.alerts.filter(alert => alert.timestamp >= cutoffDate);
        this.currentPage = 1;
        this.renderAlerts();
    }

    showAlertDetails(alert) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Alert Details</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="alert-detail-item">
                        <strong>Title:</strong> ${alert.title}
                    </div>
                    <div class="alert-detail-item">
                        <strong>Description:</strong> ${alert.description}
                    </div>
                    <div class="alert-detail-item">
                        <strong>Priority:</strong> <span class="priority-${alert.priority}">${alert.priority.toUpperCase()}</span>
                    </div>
                    <div class="alert-detail-item">
                        <strong>Status:</strong> <span class="status-${alert.status}">${alert.status}</span>
                    </div>
                    <div class="alert-detail-item">
                        <strong>Child:</strong> ${alert.child}
                    </div>
                    <div class="alert-detail-item">
                        <strong>Location:</strong> ${alert.location}
                    </div>
                    <div class="alert-detail-item">
                        <strong>Time:</strong> ${alert.timestamp.toLocaleString()}
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Close</button>
                    ${alert.status === 'pending' ? `<button class="btn-primary" onclick="this.closest('.modal-overlay').remove(); window.alertsPage.dismissAlert(${alert.id})">Resolve Alert</button>` : ''}
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    dismissAlert(alertId) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
            alert.status = 'resolved';
            this.renderAlerts();
            this.showNotification(`Alert "${alert.title}" has been resolved`, 'success');
        }
    }

    updatePagination() {
        const totalPages = Math.ceil(this.filteredAlerts.length / this.itemsPerPage);
        const pageInfo = document.querySelector('.page-info');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        
        if (pageInfo) {
            pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;
        }
        
        if (prevBtn) {
            prevBtn.disabled = this.currentPage <= 1;
        }
        
        if (nextBtn) {
            nextBtn.disabled = this.currentPage >= totalPages;
        }
    }

    updateAlertStats() {
        const highCount = this.filteredAlerts.filter(a => a.priority === 'high').length;
        const mediumCount = this.filteredAlerts.filter(a => a.priority === 'medium').length;
        const lowCount = this.filteredAlerts.filter(a => a.priority === 'low').length;
        
        // Update stats if elements exist
        const highEl = document.getElementById('highAlerts');
        const mediumEl = document.getElementById('mediumAlerts');
        const lowEl = document.getElementById('lowAlerts');
        
        if (highEl) highEl.textContent = highCount;
        if (mediumEl) mediumEl.textContent = mediumCount;
        if (lowEl) lowEl.textContent = lowCount;
    }

    exportAlerts() {
        const csvContent = this.generateCSV();
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `alerts_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        
        this.showNotification('Alerts exported successfully', 'success');
    }

    generateCSV() {
        const headers = ['ID', 'Title', 'Description', 'Priority', 'Status', 'Child', 'Location', 'Timestamp'];
        const rows = this.filteredAlerts.map(alert => [
            alert.id,
            alert.title,
            alert.description,
            alert.priority,
            alert.status,
            alert.child,
            alert.location,
            alert.timestamp.toISOString()
        ]);
        
        return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    }

    setupResponsiveBehavior() {
        if (window.innerWidth <= 768) {
            this.itemsPerPage = 3;
        } else {
            this.itemsPerPage = 5;
        }
    }

    setupTouchGestures() {
        let startX = 0;
        let startY = 0;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const diffX = startX - e.changedTouches[0].clientX;
            const diffY = startY - e.changedTouches[0].clientY;

            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 100) {
                // Swipe detected
                if (diffX > 0 && this.currentPage < Math.ceil(this.filteredAlerts.length / this.itemsPerPage)) {
                    // Swipe left - next page
                    this.currentPage++;
                    this.renderAlerts();
                } else if (diffX < 0 && this.currentPage > 1) {
                    // Swipe right - previous page
                    this.currentPage--;
                    this.renderAlerts();
                }
            }

            startX = 0;
            startY = 0;
        });
    }

    handleResize() {
        this.setupResponsiveBehavior();
        this.renderAlerts();
    }

    scrollToTop() {
        const container = document.querySelector('.alerts-container');
        if (container) {
            container.scrollTo({ top: 0, behavior: 'smooth' });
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
    window.alertsPage = new AlertsPage();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.alertsPage) {
        window.alertsPage.destroy();
    }
});
