const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    console.log('🔧 Setting up Parent Alert System Database...\n');
    
    // Try different connection configurations
    const configs = [
        { host: 'localhost', user: 'root', password: '', database: 'mysql' },
        { host: 'localhost', user: 'root', password: 'root', database: 'mysql' },
        { host: 'localhost', user: 'root', password: 'password', database: 'mysql' },
        { host: 'localhost', user: 'root', password: 'Adwait4533', database: 'mysql' },
        { host: 'localhost', user: 'root', password: 'Adwait@4533', database: 'mysql' }
    ];
    
    let connection = null;
    let workingConfig = null;
    
    // Try to connect with different passwords
    for (const config of configs) {
        try {
            console.log(`🔍 Trying to connect with password: "${config.password}"`);
            connection = await mysql.createConnection(config);
            console.log(`✅ SUCCESS! Connected with password: "${config.password}"`);
            workingConfig = config;
            break;
        } catch (error) {
            console.log(`❌ Failed with password: "${config.password}"`);
        }
    }
    
    if (!connection) {
        console.log('\n❌ Could not connect to MySQL with any password.');
        console.log('Please check your MySQL installation and password.');
        return;
    }
    
    try {
        // Create the database if it doesn't exist
        console.log('\n📊 Creating database...');
        await connection.execute('CREATE DATABASE IF NOT EXISTS parent_alert_system');
        console.log('✅ Database created successfully');
        
        // Use the database
        await connection.execute('USE parent_alert_system');
        console.log('✅ Using parent_alert_system database');
        
        // Read and execute the schema file
        console.log('\n📋 Loading database schema...');
        const schemaPath = path.join(__dirname, 'database_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Split the schema into individual statements
        const statements = schema
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        console.log(`Executing ${statements.length} SQL statements...`);
        
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.trim()) {
                try {
                    await connection.execute(statement);
                    console.log(`✅ Statement ${i + 1} executed successfully`);
                } catch (error) {
                    console.log(`⚠️ Statement ${i + 1} failed: ${error.message}`);
                }
            }
        }
        
        // Test the setup
        console.log('\n🧪 Testing database setup...');
        
        // Check tables
        const [tables] = await connection.execute('SHOW TABLES');
        console.log('📋 Tables created:', tables.map(t => Object.values(t)[0]));
        
        // Check children
        const [children] = await connection.execute('SELECT COUNT(*) as count FROM children');
        console.log(`👥 Children in database: ${children[0].count}`);
        
        // Check alerts
        const [alerts] = await connection.execute('SELECT COUNT(*) as count FROM alerts');
        console.log(`🔔 Alerts in database: ${alerts[0].count}`);
        
        console.log('\n🎉 Database setup completed successfully!');
        console.log('\n📝 Update your config.js with this working configuration:');
        console.log(`Password: "${workingConfig.password}"`);
        
        // Update config.js with the working password
        const configPath = path.join(__dirname, 'config.js');
        let configContent = fs.readFileSync(configPath, 'utf8');
        configContent = configContent.replace(
            /password: process\.env\.DB_PASSWORD \|\| '[^']*'/,
            `password: process.env.DB_PASSWORD || '${workingConfig.password}'`
        );
        fs.writeFileSync(configPath, configContent);
        console.log('✅ Updated config.js with working password');
        
    } catch (error) {
        console.error('❌ Error setting up database:', error.message);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n🔌 Database connection closed');
        }
    }
}

setupDatabase(); 