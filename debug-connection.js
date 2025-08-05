const mysql = require('mysql2/promise');
const config = require('./config');

async function debugConnection() {
    console.log('🔍 Debugging MySQL connection...');
    console.log('Config:', {
        host: config.database.host,
        user: config.database.user,
        password: config.database.password ? '***' : 'empty',
        database: config.database.database,
        port: config.database.port
    });
    
    try {
        console.log('\n🔌 Attempting to connect...');
        const connection = await mysql.createConnection(config.database);
        console.log('✅ Connection successful!');
        
        // Test a simple query
        const [rows] = await connection.execute('SELECT 1 as test');
        console.log('✅ Query test successful:', rows);
        
        // Test database-specific query
        const [tables] = await connection.execute('SHOW TABLES');
        console.log('✅ Database tables:', tables.map(t => Object.values(t)[0]));
        
        await connection.end();
        console.log('✅ Connection closed successfully');
        
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
        console.error('Error code:', error.code);
        console.error('Error number:', error.errno);
        console.error('SQL state:', error.sqlState);
    }
}

debugConnection(); 