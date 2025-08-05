class DatabaseUI {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDashboardData();
    }

    setupEventListeners() {
        // Add child form
        const addChildForm = document.getElementById('addChildForm');
        if (addChildForm) {
            addChildForm.addEventListener('submit', (e) => this.handleAddChild(e));
        }

        // Delete child buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('.delete-child-btn')) {
                const childId = e.target.dataset.childId;
                this.deleteChild(childId);
            }

            if (e.target.matches('.edit-child-btn')) {
                const childId = e.target.dataset.childId;
                this.editChild(childId);
            }

            if (e.target.matches('.resolve-alert-btn')) {
                const alertId = e.target.dataset.alertId;
                this.resolveAlert(alertId);
            }

            if (e.target.matches('.delete-alert-btn')) {
                const alertId = e.target.dataset.alertId;
                this.deleteAlert(alertId);
            }
        });
    }

    async loadDashboardData() {
        try {
            // Load dashboard statistics
            const statsResponse = await fetch('/api/dashboard/stats');
            const stats = await statsResponse.json();
            this.updateDashboardStats(stats);

            // Load children
            const childrenResponse = await fetch('/api/children');
            const children = await childrenResponse.json();
            this.updateChildrenList(children);

            // Load active alerts
            const alertsResponse = await fetch('/api/alerts/active');
            const alerts = await alertsResponse.json();
            this.updateAlertsList(alerts);

        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Failed to load dashboard data', 'error');
        }
    }

    updateDashboardStats(stats) {
        const totalChildrenEl = document.getElementById('totalChildren');
        const activeAlertsEl = document.getElementById('activeAlerts');
        const alerts24hEl = document.getElementById('alerts24h');

        if (totalChildrenEl) totalChildrenEl.textContent = stats.total_children || 0;
        if (activeAlertsEl) activeAlertsEl.textContent = stats.active_alerts || 0;
        if (alerts24hEl) alerts24hEl.textContent = stats.alerts_24h || 0;
    }

    updateChildrenList(children) {
        const childrenContainer = document.getElementById('childrenList');
        if (!childrenContainer) return;

        childrenContainer.innerHTML = children.map(child => `
            <div class="child-card" data-child-id="${child.id}">
                <div class="child-header">
                    <div class="child-avatar">${child.avatar}</div>
                    <div class="child-info">
                        <h3>${child.name}</h3>
                        <p>Age: ${child.age} • Status: <span class="status-${child.status}">${child.status}</span></p>
                        <p>Location: ${child.location}</p>
                        <p>Last seen: ${new Date(child.last_seen).toLocaleString()}</p>
                    </div>
                </div>
                <div class="child-actions">
                    <button class="edit-child-btn" data-child-id="${child.id}">Edit</button>
                    <button class="delete-child-btn" data-child-id="${child.id}">Delete</button>
                </div>
            </div>
        `).join('');
    }

    updateAlertsList(alerts) {
        const alertsContainer = document.getElementById('alertsList');
        if (!alertsContainer) return;

        if (alerts.length === 0) {
            alertsContainer.innerHTML = '<div class="no-alerts">No active alerts</div>';
            return;
        }

        alertsContainer.innerHTML = alerts.map(alert => `
            <div class="alert-card ${alert.severity}" data-alert-id="${alert.id}">
                <div class="alert-header">
                    <h4>${alert.title}</h4>
                    <span class="alert-severity ${alert.severity}">${alert.severity}</span>
                </div>
                <div class="alert-content">
                    <p>${alert.description}</p>
                    <div class="alert-meta">
                        <span>Child: ${alert.child_name}</span>
                        <span>Time: ${new Date(alert.created_at).toLocaleString()}</span>
                    </div>
                </div>
                <div class="alert-actions">
                    <button class="resolve-alert-btn" data-alert-id="${alert.id}">Resolve</button>
                    <button class="delete-alert-btn" data-alert-id="${alert.id}">Delete</button>
                </div>
            </div>
        `).join('');
    }

    async handleAddChild(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const childData = {
            name: formData.get('name'),
            age: parseInt(formData.get('age')),
            avatar: formData.get('avatar'),
            location: formData.get('location') || 'Unknown'
        };

        try {
            const response = await fetch('/api/children', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(childData)
            });

            if (response.ok) {
                this.showNotification('Child added successfully', 'success');
                event.target.reset();
                this.loadDashboardData(); // Refresh data
            } else {
                const error = await response.json();
                this.showNotification(`Failed to add child: ${error.error}`, 'error');
            }
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    async deleteChild(childId) {
        if (!confirm('Are you sure you want to delete this child? This will also delete all associated alerts and activity.')) {
            return;
        }

        try {
            const response = await fetch(`/api/children/${childId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showNotification('Child deleted successfully', 'success');
                this.loadDashboardData(); // Refresh data
            } else {
                const error = await response.json();
                this.showNotification(`Failed to delete child: ${error.error}`, 'error');
            }
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    async editChild(childId) {
        // For now, just show a simple prompt
        // In a real application, you'd show a modal with a form
        const newName = prompt('Enter new name:');
        if (!newName) return;

        try {
            const response = await fetch(`/api/children/${childId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: newName })
            });

            if (response.ok) {
                this.showNotification('Child updated successfully', 'success');
                this.loadDashboardData(); // Refresh data
            } else {
                const error = await response.json();
                this.showNotification(`Failed to update child: ${error.error}`, 'error');
            }
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    async resolveAlert(alertId) {
        try {
            const response = await fetch(`/api/alerts/${alertId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'resolved' })
            });

            if (response.ok) {
                this.showNotification('Alert resolved successfully', 'success');
                this.loadDashboardData(); // Refresh data
            } else {
                const error = await response.json();
                this.showNotification(`Failed to resolve alert: ${error.error}`, 'error');
            }
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    async deleteAlert(alertId) {
        if (!confirm('Are you sure you want to delete this alert?')) {
            return;
        }

        try {
            const response = await fetch(`/api/alerts/${alertId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showNotification('Alert deleted successfully', 'success');
                this.loadDashboardData(); // Refresh data
            } else {
                const error = await response.json();
                this.showNotification(`Failed to delete alert: ${error.error}`, 'error');
            }
        } catch (error) {
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Manual close
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.onclick = () => notification.remove();
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.databaseUI = new DatabaseUI();
}); 