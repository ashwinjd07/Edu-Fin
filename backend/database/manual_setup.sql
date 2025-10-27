-- manual_setup.sql
USE edufin;

-- Users table
DROP TABLE IF EXISTS learning_progress;
DROP TABLE IF EXISTS learning_module;
DROP TABLE IF EXISTS transaction;
DROP TABLE IF EXISTS holding;
DROP TABLE IF EXISTS portfolio;
DROP TABLE IF EXISTS investor_profile;
DROP TABLE IF EXISTS user;
DROP TABLE IF EXISTS stock_data;

CREATE TABLE user (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password VARCHAR(60) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE investor_profile (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    risk_tolerance VARCHAR(20) DEFAULT 'moderate',
    investment_goal VARCHAR(100) DEFAULT 'growth',
    experience_level VARCHAR(20) DEFAULT 'beginner',
    preferred_sectors TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE portfolio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) DEFAULT 'Main Portfolio',
    initial_balance DECIMAL(15,2) DEFAULT 10000.00,
    current_balance DECIMAL(15,2) DEFAULT 10000.00,
    is_simulator BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
);

CREATE TABLE holding (
    id INT AUTO_INCREMENT PRIMARY KEY,
    portfolio_id INT NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    quantity INT NOT NULL,
    average_price DECIMAL(10,2) NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE
);

CREATE TABLE transaction (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    portfolio_id INT NOT NULL,
    symbol VARCHAR(10) NOT NULL,
    transaction_type VARCHAR(4) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (portfolio_id) REFERENCES portfolio(id) ON DELETE CASCADE
);

CREATE TABLE learning_module (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    module_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    duration INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE learning_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    module_id INT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    last_accessed DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES learning_module(id) ON DELETE CASCADE
);

CREATE TABLE stock_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    symbol VARCHAR(10) NOT NULL,
    date DATE NOT NULL,
    open_price DECIMAL(10,2),
    high_price DECIMAL(10,2),
    low_price DECIMAL(10,2),
    close_price DECIMAL(10,2),
    volume BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample learning modules
INSERT INTO learning_module (title, content, module_type, difficulty, duration) VALUES
('Introduction to Stock Market', 'Learn the basics of stock market investing...', 'article', 'beginner', 30),
('Technical Analysis Fundamentals', 'Understanding charts and technical indicators...', 'video', 'intermediate', 45),
('Risk Management Strategies', 'How to manage risk in your investment portfolio...', 'article', 'intermediate', 25),
('Portfolio Diversification', 'The importance of diversifying your investments...', 'video', 'beginner', 35);

SELECT '✅ Database setup completed successfully!' as status;