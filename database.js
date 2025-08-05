const mysql = require('mysql2/promise');
const config = require('./config');

class Database {
    constructor() {
        this.connection = null;
        this.config = {
            ...config.database,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        };
    }

    async connect() {
        try {
            this.connection = await mysql.createConnection(this.config);
            console.log('Database connected successfully');
        } catch (error) {
            console.error('Database connection failed:', error);
            throw error;
        }
    }

    async disconnect() {
        if (this.connection) {
            await this.connection.end();
            console.log('Database disconnected');
        }
    }

    // Children CRUD operations
    async getAllChildren() {
        try {
            const [rows] = await this.connection.execute(
                'SELECT * FROM children ORDER BY created_at DESC'
            );
            return rows;
        } catch (error) {
            console.error('Error getting children:', error);
            throw error;
        }
    }

    async getChildById(id) {
        try {
            const [rows] = await this.connection.execute(
                'SELECT * FROM children WHERE id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Error getting child:', error);
            throw error;
        }
    }

    async createChild(childData) {
        try {
            const [result] = await this.connection.execute(
                'INSERT INTO children (name, age, avatar, location) VALUES (?, ?, ?, ?)',
                [childData.name, childData.age, childData.avatar, childData.location]
            );
            
            const newChild = await this.getChildById(result.insertId);
            return newChild;
        } catch (error) {
            console.error('Error creating child:', error);
            throw error;
        }
    }

    async updateChild(id, childData) {
        try {
            await this.connection.execute(
                'UPDATE children SET name = ?, age = ?, avatar = ?, location = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [childData.name, childData.age, childData.avatar, childData.location, id]
            );
            
            const updatedChild = await this.getChildById(id);
            return updatedChild;
        } catch (error) {
            console.error('Error updating child:', error);
            throw error;
        }
    }

    async deleteChild(id) {
        try {
            const [result] = await this.connection.execute(
                'DELETE FROM children WHERE id = ?',
                [id]
            );
            return { deleted: result.affectedRows > 0 };
        } catch (error) {
            console.error('Error deleting child:', error);
            throw error;
        }
    }

    async updateChildStatus(id, status, location) {
        try {
            await this.connection.execute(
                'CALL UpdateChildStatus(?, ?, ?)',
                [id, status, location]
            );
            
            const updatedChild = await this.getChildById(id);
            return updatedChild;
        } catch (error) {
            console.error('Error updating child status:', error);
            throw error;
        }
    }

    // Alerts operations
    async getAllAlerts(childId = null, status = null) {
        try {
            let query = `
                SELECT a.*, c.name as child_name, c.avatar as child_avatar, c.age as child_age
                FROM alerts a
                LEFT JOIN children c ON a.child_id = c.id
            `;
            let params = [];
            
            if (childId || status) {
                query += " WHERE ";
                if (childId) {
                    query += "a.child_id = ?";
                    params.push(childId);
                }
                if (status) {
                    if (childId) query += " AND ";
                    query += "a.status = ?";
                    params.push(status);
                }
            }
            
            query += " ORDER BY a.created_at DESC";
            
            const [rows] = await this.connection.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Error getting alerts:', error);
            throw error;
        }
    }

    async getActiveAlerts() {
        try {
            const [rows] = await this.connection.execute(
                'SELECT * FROM active_alerts_view'
            );
            return rows;
        } catch (error) {
            console.error('Error getting active alerts:', error);
            throw error;
        }
    }

    async createAlert(alertData) {
        try {
            const [result] = await this.connection.execute(
                'CALL CreateAlert(?, ?, ?, ?, ?)',
                [alertData.child_id, alertData.type, alertData.severity, alertData.title, alertData.description]
            );
            
            const newAlert = await this.getAlertById(result[0][0].alert_id);
            return newAlert;
        } catch (error) {
            console.error('Error creating alert:', error);
            throw error;
        }
    }

    async getAlertById(id) {
        try {
            const [rows] = await this.connection.execute(
                'SELECT a.*, c.name as child_name, c.avatar as child_avatar FROM alerts a LEFT JOIN children c ON a.child_id = c.id WHERE a.id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Error getting alert:', error);
            throw error;
        }
    }

    async updateAlertStatus(id, status) {
        try {
            if (status === 'resolved') {
                await this.connection.execute(
                    'CALL ResolveAlert(?)',
                    [id]
                );
            } else {
                await this.connection.execute(
                    'UPDATE alerts SET status = ? WHERE id = ?',
                    [status, id]
                );
            }
            
            const updatedAlert = await this.getAlertById(id);
            return updatedAlert;
        } catch (error) {
            console.error('Error updating alert status:', error);
            throw error;
        }
    }

    async deleteAlert(id) {
        try {
            const [result] = await this.connection.execute(
                'DELETE FROM alerts WHERE id = ?',
                [id]
            );
            return { deleted: result.affectedRows > 0 };
        } catch (error) {
            console.error('Error deleting alert:', error);
            throw error;
        }
    }

    // Activity log operations
    async logActivity(activityData) {
        try {
            const [result] = await this.connection.execute(
                'INSERT INTO activity_log (child_id, activity_type, description, metadata) VALUES (?, ?, ?, ?)',
                [activityData.child_id, activityData.activity_type, activityData.description, JSON.stringify(activityData.metadata || {})]
            );
            
            return { id: result.insertId, ...activityData };
        } catch (error) {
            console.error('Error logging activity:', error);
            throw error;
        }
    }

    async getActivityLog(childId = null, limit = 50) {
        try {
            let query = `
                SELECT al.*, c.name as child_name, c.avatar as child_avatar
                FROM activity_log al
                LEFT JOIN children c ON al.child_id = c.id
            `;
            let params = [];
            
            if (childId) {
                query += " WHERE al.child_id = ?";
                params.push(childId);
            }
            
            query += " ORDER BY al.created_at DESC LIMIT ?";
            params.push(limit);
            
            const [rows] = await this.connection.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Error getting activity log:', error);
            throw error;
        }
    }

    // Dashboard statistics
    async getDashboardStats() {
        try {
            const [rows] = await this.connection.execute('CALL GetDashboardStats()');
            return rows[0][0];
        } catch (error) {
            console.error('Error getting dashboard stats:', error);
            throw error;
        }
    }

    async getChildrenStatus() {
        try {
            const [rows] = await this.connection.execute('SELECT * FROM children_status_view');
            return rows;
        } catch (error) {
            console.error('Error getting children status:', error);
            throw error;
        }
    }

    // Screen captures operations
    async saveScreenCapture(captureData) {
        try {
            const [result] = await this.connection.execute(
                'INSERT INTO screen_captures (child_id, file_path, ml_analysis_result, ml_confidence, is_harmful) VALUES (?, ?, ?, ?, ?)',
                [captureData.child_id, captureData.file_path, JSON.stringify(captureData.ml_analysis_result), captureData.ml_confidence, captureData.is_harmful]
            );
            
            return { id: result.insertId, ...captureData };
        } catch (error) {
            console.error('Error saving screen capture:', error);
            throw error;
        }
    }

    async getScreenCaptures(childId = null, limit = 20) {
        try {
            let query = `
                SELECT sc.*, c.name as child_name, c.avatar as child_avatar
                FROM screen_captures sc
                LEFT JOIN children c ON sc.child_id = c.id
            `;
            let params = [];
            
            if (childId) {
                query += " WHERE sc.child_id = ?";
                params.push(childId);
            }
            
            query += " ORDER BY sc.created_at DESC LIMIT ?";
            params.push(limit);
            
            const [rows] = await this.connection.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Error getting screen captures:', error);
            throw error;
        }
    }

    // Test connection
    async testConnection() {
        try {
            const [rows] = await this.connection.execute('SELECT 1 as test');
            return rows[0].test === 1;
        } catch (error) {
            console.error('Database connection test failed:', error);
            return false;
        }
    }
}

module.exports = new Database(); 