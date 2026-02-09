// Review Controller
const pool = require('../config/database');
const { sanitizeInput } = require('../middleware/validation');

// Create review
const createReview = async (req, res) => {
    try {
        const { product_id, order_id, rating, review_title, review_text } = req.body;
        const userId = req.user.user_id;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        const connection = await pool.getConnection();

        // Verify product exists
        const [products] = await connection.execute(
            'SELECT product_id FROM products WHERE product_id = ?',
            [product_id]
        );

        if (products.length === 0) {
            connection.release();
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Insert review
        const [result] = await connection.execute(
            `INSERT INTO reviews (product_id, user_id, order_id, rating, review_title, review_text)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                product_id,
                userId,
                order_id,
                rating,
                sanitizeInput(review_title),
                sanitizeInput(review_text)
            ]
        );

        connection.release();

        res.status(201).json({
            success: true,
            message: 'Review posted successfully',
            review_id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to post review',
            error: error.message
        });
    }
};

// Get product reviews
const getProductReviews = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const connection = await pool.getConnection();

        const [reviews] = await connection.execute(
            `SELECT r.*, CONCAT(u.first_name, ' ', u.last_name) as reviewer_name
             FROM reviews r
             JOIN users u ON r.user_id = u.user_id
             WHERE r.product_id = ?
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [id, parseInt(limit), offset]
        );

        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM reviews WHERE product_id = ?',
            [id]
        );

        connection.release();

        res.json({
            success: true,
            reviews,
            total: countResult[0].total,
            page: parseInt(page),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve reviews',
            error: error.message
        });
    }
};

// Get user reviews
const getUserReviews = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const connection = await pool.getConnection();

        const [reviews] = await connection.execute(
            `SELECT r.*, p.product_name, p.product_id
             FROM reviews r
             JOIN products p ON r.product_id = p.product_id
             WHERE r.user_id = ?
             ORDER BY r.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, parseInt(limit), offset]
        );

        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM reviews WHERE user_id = ?',
            [userId]
        );

        connection.release();

        res.json({
            success: true,
            reviews,
            total: countResult[0].total,
            page: parseInt(page),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve reviews',
            error: error.message
        });
    }
};

// Update review
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, review_title, review_text } = req.body;
        const userId = req.user.user_id;

        const connection = await pool.getConnection();

        const [reviews] = await connection.execute(
            'SELECT review_id FROM reviews WHERE review_id = ? AND user_id = ?',
            [id, userId]
        );

        if (reviews.length === 0) {
            connection.release();
            return res.status(403).json({
                success: false,
                message: 'You can only update your own reviews'
            });
        }

        await connection.execute(
            `UPDATE reviews SET rating = ?, review_title = ?, review_text = ? WHERE review_id = ?`,
            [rating, sanitizeInput(review_title), sanitizeInput(review_text), id]
        );

        connection.release();

        res.json({
            success: true,
            message: 'Review updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to update review',
            error: error.message
        });
    }
};

// Delete review
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        const connection = await pool.getConnection();

        const [reviews] = await connection.execute(
            'SELECT review_id FROM reviews WHERE review_id = ? AND user_id = ?',
            [id, userId]
        );

        if (reviews.length === 0) {
            connection.release();
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own reviews'
            });
        }

        await connection.execute('DELETE FROM reviews WHERE review_id = ?', [id]);
        connection.release();

        res.json({
            success: true,
            message: 'Review deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete review',
            error: error.message
        });
    }
};

module.exports = {
    createReview,
    getProductReviews,
    getUserReviews,
    updateReview,
    deleteReview
};
