-- Parent Alert System Database Schema
-- MySQL Workbench compatible

-- Create the database
CREATE DATABASE IF NOT EXISTS parent_alert_system;
USE parent_alert_system;

-- Children table
CREATE TABLE children (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    avatar VARCHAR(10) DEFAULT '👤',
    status ENUM('safe', 'warning', 'danger') DEFAULT 'safe',
    location VARCHAR(100) DEFAULT 'Unknown',
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Alerts table
CREATE TABLE alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT,
    type VARCHAR(50) NOT NULL,
    severity ENUM('low', 'medium', 'high') DEFAULT 'medium',
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status ENUM('active', 'resolved', 'dismissed') DEFAULT 'active',
    ml_confidence DECIMAL(5,2) DEFAULT 0.00,
    screenshot_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

-- Activity log table
CREATE TABLE activity_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT,
    activity_type VARCHAR(50) NOT NULL,
    description TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

-- Screen captures table
CREATE TABLE screen_captures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    child_id INT,
    file_path VARCHAR(500) NOT NULL,
    ml_analysis_result JSON,
    ml_confidence DECIMAL(5,2) DEFAULT 0.00,
    is_harmful BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO children (name, age, avatar, status, location) VALUES
('Emma', 8, '👧', 'safe', 'School'),
('Alex', 10, '👦', 'safe', 'Home'),
('Sophia', 7, '👧', 'safe', 'Park'),
('Lucas', 12, '👦', 'warning', 'Library');

-- Insert sample alerts
INSERT INTO alerts (child_id, type, severity, title, description, status) VALUES
(1, 'location_change', 'medium', 'Emma left school', 'Child left designated safe zone', 'active'),
(2, 'screen_time', 'low', 'Alex exceeded screen time', 'Child has been on device for 3 hours', 'resolved'),
(3, 'unknown_contact', 'high', 'Unknown contact detected', 'Child received message from unknown number', 'active'),
(4, 'inappropriate_content', 'high', 'Harmful content detected', 'ML model detected inappropriate content', 'active');

-- Insert sample activity
INSERT INTO activity_log (child_id, activity_type, description) VALUES
(1, 'login', 'Child logged into device'),
(1, 'location_update', 'Location changed to: School'),
(2, 'app_launch', 'Launched YouTube app'),
(3, 'message_received', 'Received message from unknown contact'),
(4, 'content_analysis', 'Screen content analyzed by ML model');

-- Create indexes for better performance
CREATE INDEX idx_children_status ON children(status);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_alerts_child_id ON alerts(child_id);
CREATE INDEX idx_alerts_created_at ON alerts(created_at);
CREATE INDEX idx_activity_child_id ON activity_log(child_id);
CREATE INDEX idx_activity_created_at ON activity_log(created_at);
CREATE INDEX idx_captures_child_id ON screen_captures(child_id);
CREATE INDEX idx_captures_created_at ON screen_captures(created_at);

-- Create views for common queries
CREATE VIEW active_alerts_view AS
SELECT 
    a.id,
    a.title,
    a.description,
    a.severity,
    a.status,
    a.created_at,
    c.name as child_name,
    c.avatar as child_avatar,
    c.age as child_age
FROM alerts a
JOIN children c ON a.child_id = c.id
WHERE a.status = 'active'
ORDER BY a.created_at DESC;

CREATE VIEW children_status_view AS
SELECT 
    c.id,
    c.name,
    c.age,
    c.avatar,
    c.status,
    c.location,
    c.last_seen,
    COUNT(CASE WHEN a.status = 'active' THEN 1 END) as active_alerts_count,
    COUNT(CASE WHEN a.severity = 'high' AND a.status = 'active' THEN 1 END) as high_priority_alerts
FROM children c
LEFT JOIN alerts a ON c.id = a.child_id
GROUP BY c.id, c.name, c.age, c.avatar, c.status, c.location, c.last_seen;

-- Create stored procedures for common operations

-- Procedure to add a new child
DELIMITER //
CREATE PROCEDURE AddChild(
    IN p_name VARCHAR(100),
    IN p_age INT,
    IN p_avatar VARCHAR(10),
    IN p_location VARCHAR(100)
)
BEGIN
    INSERT INTO children (name, age, avatar, location) 
    VALUES (p_name, p_age, p_avatar, p_location);
    
    SELECT LAST_INSERT_ID() as child_id;
END //
DELIMITER ;

-- Procedure to update child status
DELIMITER //
CREATE PROCEDURE UpdateChildStatus(
    IN p_child_id INT,
    IN p_status ENUM('safe', 'warning', 'danger'),
    IN p_location VARCHAR(100)
)
BEGIN
    UPDATE children 
    SET status = p_status, location = p_location, last_seen = CURRENT_TIMESTAMP
    WHERE id = p_child_id;
    
    SELECT ROW_COUNT() as rows_affected;
END //
DELIMITER ;

-- Procedure to create an alert
DELIMITER //
CREATE PROCEDURE CreateAlert(
    IN p_child_id INT,
    IN p_type VARCHAR(50),
    IN p_severity ENUM('low', 'medium', 'high'),
    IN p_title VARCHAR(200),
    IN p_description TEXT
)
BEGIN
    INSERT INTO alerts (child_id, type, severity, title, description)
    VALUES (p_child_id, p_type, p_severity, p_title, p_description);
    
    SELECT LAST_INSERT_ID() as alert_id;
END //
DELIMITER ;

-- Procedure to resolve an alert
DELIMITER //
CREATE PROCEDURE ResolveAlert(
    IN p_alert_id INT
)
BEGIN
    UPDATE alerts 
    SET status = 'resolved', resolved_at = CURRENT_TIMESTAMP
    WHERE id = p_alert_id;
    
    SELECT ROW_COUNT() as rows_affected;
END //
DELIMITER ;

-- Procedure to get dashboard statistics
DELIMITER //
CREATE PROCEDURE GetDashboardStats()
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM children) as total_children,
        (SELECT COUNT(*) FROM alerts WHERE status = 'active') as active_alerts,
        (SELECT COUNT(*) FROM alerts WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as alerts_24h,
        (SELECT COUNT(*) FROM screen_captures WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as captures_24h,
        (SELECT COUNT(*) FROM screen_captures WHERE is_harmful = 1 AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) as harmful_content_7d;
END //
DELIMITER ;

-- Grant permissions (adjust as needed for your MySQL setup)
-- GRANT ALL PRIVILEGES ON parent_alert_system.* TO 'your_username'@'localhost';
-- FLUSH PRIVILEGES; 

   SHOW DATABASES;
      USE parent_alert_system;
      
         SHOW TABLES;