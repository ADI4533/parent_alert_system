class SettingsPage {
    constructor() {
        this.init();
        this.currentSection = 'notifications';
    }

    init() {
        this.bindEvents();
        this.setupResponsiveBehavior();
        this.loadSettings();
    }

    bindEvents() {
        // Navigation switching
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sectionId = e.currentTarget.dataset.section;
                this.switchSection(sectionId);
            });
        });
        
        // Toggle switches
        document.querySelectorAll('.toggle-switch input').forEach(input => {
            input.addEventListener('change', (e) => {
                this.handleSettingChange(e);
            });
        });

        // Theme selection
        document.querySelectorAll('.theme-select-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                this.selectTheme(theme);
            });
        });

        // Add child button
        const addChildBtn = document.getElementById('addChildBtn');
        if (addChildBtn) {
            addChildBtn.addEventListener('click', () => {
                this.showAddChildModal();
            });
        }

        // Save settings button
        const saveSettingsBtn = document.getElementById('saveSettings');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                this.saveAllSettings();
            });
        }

        // Export settings button
        const exportSettingsBtn = document.getElementById('exportSettings');
        if (exportSettingsBtn) {
            exportSettingsBtn.addEventListener('click', () => {
                this.exportSettings();
            });
        }

        // Child action buttons
        document.querySelectorAll('.child-actions .btn-secondary').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.textContent.toLowerCase();
                const childCard = e.target.closest('.child-profile-card');
                const childName = childCard.querySelector('h4').textContent;
                
                if (action === 'edit') {
                    this.editChild(childName);
                } else if (action === 'devices') {
                    this.manageDevices(childName);
                }
            });
        });

        // Responsive behavior
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    switchSection(sectionId) {
        // Remove active class from all nav items and sections
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelectorAll('.settings-section').forEach(section => section.classList.remove('active'));
        
        // Add active class to clicked nav item and corresponding section
        const activeNavItem = document.querySelector(`[data-section="${sectionId}"]`);
        const activeSection = document.getElementById(sectionId);
        
        if (activeNavItem && activeSection) {
            activeNavItem.classList.add('active');
            activeSection.classList.add('active');
            this.currentSection = sectionId;
            
            // Add animation
            activeSection.style.animation = 'fadeIn 0.3s ease-out';
            setTimeout(() => {
                activeSection.style.animation = '';
            }, 300);
        }
    }

    selectTheme(theme) {
        // Update theme selection UI
        document.querySelectorAll('.theme-option-card').forEach(card => {
            card.classList.remove('active');
        });
        document.querySelectorAll('.theme-select-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.textContent = 'Select';
        });

        const selectedCard = document.querySelector(`[data-theme="${theme}"]`).closest('.theme-option-card');
        const selectedBtn = document.querySelector(`[data-theme="${theme}"]`);
        
        if (selectedCard && selectedBtn) {
            selectedCard.classList.add('active');
            selectedBtn.classList.add('active');
            selectedBtn.textContent = 'Selected';
        }

        // Apply theme using the theme manager
        if (window.themeManager) {
            window.themeManager.setTheme(theme);
        }

        this.saveSetting('theme', theme);
        this.showNotification(`Theme changed to ${theme} mode`, 'success');
    }

    handleSettingChange(event) {
        const setting = event.target;
        const settingName = setting.name || setting.id;
        const isChecked = setting.checked;
        const value = setting.value || isChecked;

        // Visual feedback
        const settingItem = setting.closest('.setting-item');
        if (settingItem) {
            settingItem.style.background = isChecked ? 'rgba(0, 196, 140, 0.1)' : 'var(--background-color)';
            setTimeout(() => {
                settingItem.style.background = '';
            }, 500);
        }

        // Save setting
        this.saveSetting(settingName, value);
        
        // Show notification for important settings
        if (settingName.includes('notification') || settingName.includes('alert')) {
            this.showNotification(`Notification setting updated`, 'success');
        }
    }

    saveSetting(name, value) {
        localStorage.setItem(`setting_${name}`, JSON.stringify(value));
        console.log(`Setting saved: ${name} = ${value}`);
    }

    saveAllSettings() {
        // Collect all settings
        const settings = {};
        document.querySelectorAll('.toggle-switch input, .setting-select').forEach(input => {
            const settingName = input.name || input.id;
            const value = input.type === 'checkbox' ? input.checked : input.value;
            settings[settingName] = value;
        });

        // Save to localStorage
        localStorage.setItem('parentAlert_settings', JSON.stringify(settings));
        
        this.showNotification('All settings saved successfully!', 'success');
    }

    exportSettings() {
        const settings = localStorage.getItem('parentAlert_settings');
        if (settings) {
            const blob = new Blob([settings], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'parentalert-settings.json';
            a.click();
            URL.revokeObjectURL(url);
            
            this.showNotification('Settings exported successfully!', 'success');
        } else {
            this.showNotification('No settings to export', 'info');
        }
    }

    loadSettings() {
        // Load saved settings from localStorage
        const savedSettings = localStorage.getItem('parentAlert_settings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            
            Object.keys(settings).forEach(settingName => {
                const input = document.querySelector(`[name="${settingName}"], [id="${settingName}"]`);
                if (input) {
                    if (input.type === 'checkbox') {
                        input.checked = settings[settingName];
                    } else {
                        input.value = settings[settingName];
                    }
                }
            });
        }

        // Load theme setting
        const currentTheme = localStorage.getItem('theme') || 'light';
        this.selectTheme(currentTheme);
    }

    showAddChildModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Child</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="add-child-form">
                        <div class="form-group">
                            <label for="child-name">Full Name:</label>
                            <input type="text" id="child-name" required placeholder="Enter child's full name">
                        </div>
                        <div class="form-group">
                            <label for="child-age">Age:</label>
                            <input type="number" id="child-age" min="1" max="18" required placeholder="Enter age">
                        </div>
                        <div class="form-group">
                            <label for="child-device">Primary Device:</label>
                            <input type="text" id="child-device" placeholder="e.g., iPhone, Android Tablet, Laptop">
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
                            <button type="submit" class="btn-primary">Add Child</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Close modal on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Close modal on X button
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });

        // Handle form submission
        const form = modal.querySelector('#add-child-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addChild(form);
            modal.remove();
        });
    }

    addChild(form) {
        const name = form.querySelector('#child-name').value;
        const age = form.querySelector('#child-age').value;
        const device = form.querySelector('#child-device').value;

        // Add to children grid
        const childrenGrid = document.querySelector('.children-grid');
        const childCard = document.createElement('div');
        childCard.className = 'child-profile-card';
        childCard.innerHTML = `
            <div class="child-avatar">👶</div>
            <div class="child-info">
                <h4>${name}</h4>
                <p class="child-age">Age: ${age} years old</p>
                <div class="child-devices">
                    <span class="device-tag">📱 ${device || 'Device not specified'}</span>
                </div>
                <p class="last-active">Last active: Just now</p>
            </div>
            <div class="child-actions">
                <button class="btn-secondary small">Edit</button>
                <button class="btn-secondary small">Devices</button>
            </div>
        `;

        childrenGrid.appendChild(childCard);
        this.showNotification(`Child ${name} added successfully!`, 'success');
        
        // Rebind events for new buttons
        this.bindEvents();
    }

    editChild(childName) {
        this.showNotification(`Editing ${childName}...`, 'info');
        // In a real app, this would open an edit modal
    }

    manageDevices(childName) {
        this.showNotification(`Managing devices for ${childName}...`, 'info');
        // In a real app, this would open a device management modal
    }

    setupResponsiveBehavior() {
        if (window.innerWidth <= 768) {
            this.setupMobileNavigation();
        }
    }

    setupMobileNavigation() {
        const navContainer = document.querySelector('.settings-nav');
        if (navContainer) {
            navContainer.style.overflowX = 'auto';
            navContainer.style.scrollbarWidth = 'none';
            navContainer.style.msOverflowStyle = 'none';
        }
    }

    handleResize() {
        if (window.innerWidth <= 768) {
            this.setupMobileNavigation();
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
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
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
}

// Initialize settings page when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    new SettingsPage();
});
