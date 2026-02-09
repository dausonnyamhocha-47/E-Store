// Authentication Controller
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const config = require('../config/config');
const { validateUserRegistration, sanitizeInput } = require('../middleware/validation');

// Register new user
const register = async (req, res) => {
    try {
        const { username, email, password, first_name, last_name, phone, address, city, postal_code } = req.body;

        // Validate input
        const validation = validateUserRegistration({
            username: sanitizeInput(username),
            email: sanitizeInput(email),
            password,
            first_name: sanitizeInput(first_name),
            last_name: sanitizeInput(last_name)
        });

        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                errors: validation.errors
            });
        }

        const connection = await pool.getConnection();

        // Check if user already exists
        const [existingUsers] = await connection.execute(
            'SELECT user_id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            connection.release();
            return res.status(400).json({
                success: false,
                message: 'Email or username already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const [result] = await connection.execute(
            `INSERT INTO users (username, email, password_hash, first_name, last_name, phone, address, city, postal_code, role)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'customer')`,
            [username, email, hashedPassword, first_name, last_name, phone || null, address || null, city || null, postal_code || null]
        );

        connection.release();

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user_id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const connection = await pool.getConnection();

        const [users] = await connection.execute(
            'SELECT * FROM users WHERE email = ? AND account_status = "active"',
            [email]
        );

        connection.release();

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                user_id: user.user_id,
                email: user.email,
                username: user.username,
                role: user.role,
                first_name: user.first_name,
                last_name: user.last_name
            },
            config.JWT_SECRET,
            { expiresIn: config.JWT_EXPIRE }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

// Get user profile
const getProfile = async (req, res) => {
    try {
        const connection = await pool.getConnection();

        const [users] = await connection.execute(
            'SELECT user_id, username, email, first_name, last_name, phone, address, city, postal_code, role, account_status, created_at FROM users WHERE user_id = ?',
            [req.user.user_id]
        );

        connection.release();

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: users[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve profile',
            error: error.message
        });
    }
};

// Update user profile
const updateProfile = async (req, res) => {
    try {
        const { first_name, last_name, phone, address, city, postal_code } = req.body;

        const connection = await pool.getConnection();

        await connection.execute(
            `UPDATE users SET first_name = ?, last_name = ?, phone = ?, address = ?, city = ?, postal_code = ? WHERE user_id = ?`,
            [
                sanitizeInput(first_name),
                sanitizeInput(last_name),
                phone || null,
                sanitizeInput(address),
                sanitizeInput(city),
                postal_code || null,
                req.user.user_id
            ]
        );

        connection.release();

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile
};
