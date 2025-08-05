module.exports = {
    database: {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Adwait4533',
        database: process.env.DB_NAME || 'parent_alert_system',
        port: process.env.DB_PORT || 3306
    },
    server: {
        port: process.env.PORT || 3000
    }
}; 