// Product Controller
const pool = require('../config/database');
const { validateProductCreation, sanitizeInput } = require('../middleware/validation');

// Get all products with filters
const getAllProducts = async (req, res) => {
    try {
        const { category_id, search, min_price, max_price, sort_by, page = 1, limit = 12 } = req.query;
        const offset = (page - 1) * limit;

        let query = 'SELECT * FROM products WHERE is_active = TRUE';
        const params = [];

        if (category_id) {
            query += ' AND category_id = ?';
            params.push(category_id);
        }

        if (search) {
            query += ' AND (product_name LIKE ? OR description LIKE ? OR brand LIKE ?)';
            const searchTerm = `%${sanitizeInput(search)}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (min_price) {
            query += ' AND price >= ?';
            params.push(min_price);
        }

        if (max_price) {
            query += ' AND price <= ?';
            params.push(max_price);
        }

        // Sorting
        if (sort_by === 'price_asc') {
            query += ' ORDER BY price ASC';
        } else if (sort_by === 'price_desc') {
            query += ' ORDER BY price DESC';
        } else if (sort_by === 'newest') {
            query += ' ORDER BY created_at DESC';
        } else {
            query += ' ORDER BY product_name ASC';
        }

        query += ' LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const connection = await pool.getConnection();
        const [products] = await connection.execute(query, params);

        // Get total count
        let countQuery = 'SELECT COUNT(*) as total FROM products WHERE is_active = TRUE';
        const countParams = [];

        if (category_id) {
            countQuery += ' AND category_id = ?';
            countParams.push(category_id);
        }

        if (search) {
            countQuery += ' AND (product_name LIKE ? OR description LIKE ? OR brand LIKE ?)';
            const searchTerm = `%${sanitizeInput(search)}%`;
            countParams.push(searchTerm, searchTerm, searchTerm);
        }

        if (min_price) {
            countQuery += ' AND price >= ?';
            countParams.push(min_price);
        }

        if (max_price) {
            countQuery += ' AND price <= ?';
            countParams.push(max_price);
        }

        const [countResult] = await connection.execute(countQuery, countParams);
        connection.release();

        res.json({
            success: true,
            products,
            total: countResult[0].total,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve products',
            error: error.message
        });
    }
};

// Get single product
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const connection = await pool.getConnection();

        const [products] = await connection.execute(
            'SELECT * FROM products WHERE product_id = ? AND is_active = TRUE',
            [id]
        );

        if (products.length === 0) {
            connection.release();
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const product = products[0];

        // Get average rating
        const [ratings] = await connection.execute(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ?',
            [id]
        );

        connection.release();

        res.json({
            success: true,
            product: {
                ...product,
                average_rating: ratings[0].avg_rating || 0,
                review_count: ratings[0].review_count || 0
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve product',
            error: error.message
        });
    }
};

// Create new product (Admin only)
const createProduct = async (req, res) => {
    try {
        const { product_name, description, price, category_id, quantity_in_stock, brand, sku, weight, dimensions, warranty_months } = req.body;

        const validation = validateProductCreation({
            product_name: sanitizeInput(product_name),
            price,
            category_id,
            sku: sanitizeInput(sku)
        });

        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                errors: validation.errors
            });
        }

        const connection = await pool.getConnection();

        const [result] = await connection.execute(
            `INSERT INTO products (product_name, description, price, category_id, quantity_in_stock, brand, sku, weight, dimensions, warranty_months)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                sanitizeInput(product_name),
                sanitizeInput(description),
                price,
                category_id,
                quantity_in_stock || 0,
                sanitizeInput(brand),
                sanitizeInput(sku),
                weight || null,
                sanitizeInput(dimensions),
                warranty_months || null
            ]
        );

        connection.release();

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product_id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to create product',
            error: error.message
        });
    }
};

// Update product (Admin only)
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { product_name, description, price, category_id, quantity_in_stock, brand, weight, dimensions, warranty_months } = req.body;

        const connection = await pool.getConnection();

        await connection.execute(
            `UPDATE products SET product_name = ?, description = ?, price = ?, category_id = ?, quantity_in_stock = ?, brand = ?, weight = ?, dimensions = ?, warranty_months = ? WHERE product_id = ?`,
            [
                sanitizeInput(product_name),
                sanitizeInput(description),
                price,
                category_id,
                quantity_in_stock,
                sanitizeInput(brand),
                weight || null,
                sanitizeInput(dimensions),
                warranty_months || null,
                id
            ]
        );

        connection.release();

        res.json({
            success: true,
            message: 'Product updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to update product',
            error: error.message
        });
    }
};

// Delete product (Admin only)
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const connection = await pool.getConnection();

        await connection.execute(
            'UPDATE products SET is_active = FALSE WHERE product_id = ?',
            [id]
        );

        connection.release();

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete product',
            error: error.message
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
