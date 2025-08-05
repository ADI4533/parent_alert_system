const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const database = require('./database');

const app = express();
const server = http.createServer(app);
const io = new socketIo.Server(server);

const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the root directory
app.use(express.static(__dirname));

// Initialize database connection
async function initializeDatabase() {
    try {
        await database.connect();
        console.log('Database initialized successfully');
        return true;
    } catch (error) {
        console.error('Failed to initialize database:', error);
        console.log('Starting server without database connection...');
        return false;
    }
}

// API Routes

// Dashboard statistics
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        if (!database.connection) {
            return res.json({
                total_children: 0,
                active_alerts: 0,
                alerts_24h: 0,
                captures_24h: 0,
                harmful_content_7d: 0
            });
        }
        const stats = await database.getDashboardStats();
        res.json(stats);
    } catch (error) {
        console.error('Error getting dashboard stats:', error);
        res.status(500).json({ error: 'Failed to get dashboard statistics' });
    }
});

// Children management
app.get('/api/children', async (req, res) => {
    try {
        if (!database.connection) {
            return res.json([]);
        }
        const children = await database.getAllChildren();
        res.json(children);
    } catch (error) {
        console.error('Error getting children:', error);
        res.status(500).json({ error: 'Failed to get children' });
    }
});

app.get('/api/children/:id', async (req, res) => {
    try {
        const child = await database.getChildById(req.params.id);
        if (!child) {
            return res.status(404).json({ error: 'Child not found' });
        }
        res.json(child);
    } catch (error) {
        console.error('Error getting child:', error);
        res.status(500).json({ error: 'Failed to get child' });
    }
});

app.post('/api/children', async (req, res) => {
    try {
        const child = await database.createChild(req.body);
        res.status(201).json(child);
    } catch (error) {
        console.error('Error creating child:', error);
        res.status(500).json({ error: 'Failed to create child' });
    }
});

app.put('/api/children/:id', async (req, res) => {
    try {
        const child = await database.updateChild(req.params.id, req.body);
        res.json(child);
    } catch (error) {
        console.error('Error updating child:', error);
        res.status(500).json({ error: 'Failed to update child' });
    }
});

app.delete('/api/children/:id', async (req, res) => {
    try {
        await database.deleteChild(req.params.id);
        res.json({ message: 'Child deleted successfully' });
    } catch (error) {
        console.error('Error deleting child:', error);
        res.status(500).json({ error: 'Failed to delete child' });
    }
});

app.put('/api/children/:id/status', async (req, res) => {
    try {
        const { status, location } = req.body;
        const child = await database.updateChildStatus(req.params.id, status, location);
        res.json(child);
    } catch (error) {
        console.error('Error updating child status:', error);
        res.status(500).json({ error: 'Failed to update child status' });
    }
});

// Alerts management
app.get('/api/alerts', async (req, res) => {
    try {
        const { child_id, status } = req.query;
        const alerts = await database.getAllAlerts(child_id, status);
        res.json(alerts);
    } catch (error) {
        console.error('Error getting alerts:', error);
        res.status(500).json({ error: 'Failed to get alerts' });
    }
});

app.get('/api/alerts/active', async (req, res) => {
    try {
        const alerts = await database.getActiveAlerts();
        res.json(alerts);
    } catch (error) {
        console.error('Error getting active alerts:', error);
        res.status(500).json({ error: 'Failed to get active alerts' });
    }
});

app.post('/api/alerts', async (req, res) => {
    try {
        const alert = await database.createAlert(req.body);
        res.status(201).json(alert);
    } catch (error) {
        console.error('Error creating alert:', error);
        res.status(500).json({ error: 'Failed to create alert' });
    }
});

app.put('/api/alerts/:id/status', async (req, res) => {
    try {
        const alert = await database.updateAlertStatus(req.params.id, req.body.status);
        res.json(alert);
    } catch (error) {
        console.error('Error updating alert status:', error);
        res.status(500).json({ error: 'Failed to update alert status' });
    }
});

app.delete('/api/alerts/:id', async (req, res) => {
    try {
        await database.deleteAlert(req.params.id);
        res.json({ message: 'Alert deleted successfully' });
    } catch (error) {
        console.error('Error deleting alert:', error);
        res.status(500).json({ error: 'Failed to delete alert' });
    }
});

// Activity log
app.get('/api/activity', async (req, res) => {
    try {
        const { child_id, limit } = req.query;
        const activities = await database.getActivityLog(child_id, limit);
        res.json(activities);
    } catch (error) {
        console.error('Error getting activity log:', error);
        res.status(500).json({ error: 'Failed to get activity log' });
    }
});

app.post('/api/activity', async (req, res) => {
    try {
        const activity = await database.logActivity(req.body);
        res.status(201).json(activity);
    } catch (error) {
        console.error('Error logging activity:', error);
        res.status(500).json({ error: 'Failed to log activity' });
    }
});

// Children status overview
app.get('/api/children/status', async (req, res) => {
    try {
        const childrenStatus = await database.getChildrenStatus();
        res.json(childrenStatus);
    } catch (error) {
        console.error('Error getting children status:', error);
        res.status(500).json({ error: 'Failed to get children status' });
    }
});

// Legacy endpoint for IoT device data
app.post('/api/data', (req, res) => {
    console.log('Received data:', req.body);
    // Here you can add logic to analyze the data
    // For now, we just broadcast it to all clients
    io.emit('alert', req.body);
    res.status(200).send({ message: 'Data received' });
});

// Socket.io connection handler
io.on('connection', (socket) => {
    console.log('A user connected');

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down gracefully...');
    await database.disconnect();
    process.exit(0);
});

// Initialize and start server
async function startServer() {
    const dbConnected = await initializeDatabase();
    
    server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
        console.log(`Dashboard available at: http://localhost:${PORT}`);
        if (!dbConnected) {
            console.log('⚠️  Database features are disabled due to connection issues');
        }
    });
}

startServer(); 