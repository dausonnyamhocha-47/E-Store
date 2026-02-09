// Category Controller
const pool = require('../config/database');
const { sanitizeInput } = require('../middleware/validation');

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const connection = await pool.getConnection();

        const [categories] = await connection.execute(
            'SELECT * FROM categories WHERE is_active = TRUE ORDER BY category_name'
        );

        connection.release();

        res.json({
            success: true,
            categories
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve categories',
            error: error.message
        });
    }
};

// Get category with products
const getCategoryWithProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 12 } = req.query;
        const offset = (page - 1) * limit;

        const connection = await pool.getConnection();

        const [categories] = await connection.execute(
            'SELECT * FROM categories WHERE category_id = ? AND is_active = TRUE',
            [id]
        );

        if (categories.length === 0) {
            connection.release();
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const [products] = await connection.execute(
            'SELECT * FROM products WHERE category_id = ? AND is_active = TRUE LIMIT ? OFFSET ?',
            [id, parseInt(limit), offset]
        );

        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM products WHERE category_id = ? AND is_active = TRUE',
            [id]
        );

        connection.release();

        res.json({
            success: true,
            category: categories[0],
            products,
            total: countResult[0].total,
            page: parseInt(page),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve category',
            error: error.message
        });
    }
};

// Create category (Admin only)
const createCategory = async (req, res) => {
    try {
        const { category_name, description } = req.body;

        if (!category_name || category_name.length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Category name must be at least 3 characters'
            });
        }

        const connection = await pool.getConnection();

        const [result] = await connection.execute(
            'INSERT INTO categories (category_name, description) VALUES (?, ?)',
            [sanitizeInput(category_name), sanitizeInput(description)]
        );

        connection.release();

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            category_id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to create category',
            error: error.message
        });
    }
};

module.exports = {
    getAllCategories,
    getCategoryWithProducts,
    createCategory
};
