const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new socketIo.Server(server);

const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the root directory
app.use(express.static(__dirname));

// Mock data for testing
const mockChildren = [
    { id: 1, name: 'Emma', age: 8, avatar: '👧', status: 'safe', location: 'School', last_seen: new Date().toISOString() },
    { id: 2, name: 'Alex', age: 10, avatar: '👦', status: 'safe', location: 'Home', last_seen: new Date().toISOString() },
    { id: 3, name: 'Sophia', age: 7, avatar: '👧', status: 'warning', location: 'Park', last_seen: new Date().toISOString() },
    { id: 4, name: 'Lucas', age: 12, avatar: '👦', status: 'danger', location: 'Library', last_seen: new Date().toISOString() }
];

const mockAlerts = [
    { id: 1, child_id: 1, type: 'location_change', severity: 'medium', title: 'Emma left school', description: 'Child left designated safe zone', status: 'active', created_at: new Date().toISOString() },
    { id: 2, child_id: 2, type: 'screen_time', severity: 'low', title: 'Alex exceeded screen time', description: 'Child has been on device for 3 hours', status: 'resolved', created_at: new Date().toISOString() },
    { id: 3, child_id: 3, type: 'unknown_contact', severity: 'high', title: 'Unknown contact detected', description: 'Child received message from unknown number', status: 'active', created_at: new Date().toISOString() }
];

// API Routes with mock data

// Dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
    const stats = {
        total_children: mockChildren.length,
        active_alerts: mockAlerts.filter(a => a.status === 'active').length,
        alerts_24h: mockAlerts.length,
        captures_24h: 0,
        harmful_content_7d: 0
    };
    res.json(stats);
});

// Children management
app.get('/api/children', (req, res) => {
    res.json(mockChildren);
});

app.get('/api/children/:id', (req, res) => {
    const child = mockChildren.find(c => c.id == req.params.id);
    if (!child) {
        return res.status(404).json({ error: 'Child not found' });
    }
    res.json(child);
});

app.post('/api/children', (req, res) => {
    const newChild = {
        id: mockChildren.length + 1,
        ...req.body,
        last_seen: new Date().toISOString()
    };
    mockChildren.push(newChild);
    res.status(201).json(newChild);
});

// Alerts management
app.get('/api/alerts', (req, res) => {
    res.json(mockAlerts);
});

app.get('/api/alerts/active', (req, res) => {
    const activeAlerts = mockAlerts.filter(a => a.status === 'active');
    res.json(activeAlerts);
});

app.post('/api/alerts', (req, res) => {
    const newAlert = {
        id: mockAlerts.length + 1,
        ...req.body,
        created_at: new Date().toISOString()
    };
    mockAlerts.push(newAlert);
    res.status(201).json(newAlert);
});

app.put('/api/alerts/:id/status', (req, res) => {
    const alert = mockAlerts.find(a => a.id == req.params.id);
    if (!alert) {
        return res.status(404).json({ error: 'Alert not found' });
    }
    alert.status = req.body.status;
    res.json(alert);
});

// Legacy endpoint for IoT device data
app.post('/api/data', (req, res) => {
    console.log('Received data:', req.body);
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

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📊 Dashboard available at: http://localhost:${PORT}`);
    console.log('⚠️  Using mock data - database connection not available');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down gracefully...');
    process.exit(0);
}); 