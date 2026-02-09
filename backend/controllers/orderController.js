// Order Controller
const pool = require('../config/database');
const { sanitizeInput } = require('../middleware/validation');

// Create new order
const createOrder = async (req, res) => {
    try {
        const { items, delivery_address, delivery_city, delivery_postal_code, shipping_method, payment_method, payment_details, notes } = req.body;
        const userId = req.user.user_id;

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Order must contain at least one item'
            });
        }

        if (!payment_method) {
            return res.status(400).json({
                success: false,
                message: 'Payment method is required'
            });
        }

        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Calculate total and verify inventory
            let totalAmount = 0;
            const orderItems = [];

            for (const item of items) {
                const [products] = await connection.execute(
                    'SELECT product_id, price, quantity_in_stock FROM products WHERE product_id = ?',
                    [item.product_id]
                );

                if (products.length === 0) {
                    throw new Error(`Product ${item.product_id} not found`);
                }

                const product = products[0];

                if (product.quantity_in_stock < item.quantity) {
                    throw new Error(`Insufficient stock for product ${item.product_id}. Available: ${product.quantity_in_stock}`);
                }

                const lineTotal = product.price * item.quantity;
                totalAmount += lineTotal;

                orderItems.push({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    unit_price: product.price,
                    discount_percentage: item.discount_percentage || 0,
                    line_total: lineTotal * (1 - (item.discount_percentage || 0) / 100)
                });
            }

            // Recalculate total with discounts
            totalAmount = orderItems.reduce((sum, item) => sum + item.line_total, 0);

            // Create order number
            const orderNumber = `ORD-${Date.now()}-${userId}`;

            // Determine initial payment status based on payment method
            let paymentStatus = 'pending';
            if (payment_method === 'cash_on_delivery') {
                paymentStatus = 'pending_on_delivery';
            }

            // Insert order
            const [orderResult] = await connection.execute(
                `INSERT INTO orders (user_id, order_number, total_amount, delivery_address, delivery_city, delivery_postal_code, shipping_method, payment_status, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    orderNumber,
                    totalAmount,
                    sanitizeInput(delivery_address),
                    sanitizeInput(delivery_city),
                    delivery_postal_code || null,
                    shipping_method || 'standard',
                    paymentStatus,
                    sanitizeInput(notes)
                ]
            );

            const orderId = orderResult.insertId;

            // Insert order items
            for (const item of orderItems) {
                await connection.execute(
                    `INSERT INTO order_items (order_id, product_id, quantity, unit_price, discount_percentage, line_total)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [orderId, item.product_id, item.quantity, item.unit_price, item.discount_percentage, item.line_total]
                );

                // Update product inventory
                await connection.execute(
                    'UPDATE products SET quantity_in_stock = quantity_in_stock - ? WHERE product_id = ?',
                    [item.quantity, item.product_id]
                );
            }

            // Process payment and insert payment record
            const transactionId = `TXN-${Date.now()}-${orderId}`;
            let finalPaymentStatus = 'completed';

            if (payment_method === 'cash_on_delivery') {
                finalPaymentStatus = 'pending_on_delivery';
            } else if (payment_method === 'bank_transfer') {
                finalPaymentStatus = 'pending';
            } else {
                finalPaymentStatus = 'completed'; // Assuming other methods are processed immediately
            }

            // Insert payment record
            await connection.execute(
                `INSERT INTO payments (order_id, payment_method, amount, transaction_id, payment_status, payment_reference, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, NOW())`,
                [orderId, payment_method, totalAmount, transactionId, finalPaymentStatus, payment_method]
            );

            // Update order payment status
            await connection.execute(
                'UPDATE orders SET payment_status = ? WHERE order_id = ?',
                [finalPaymentStatus, orderId]
            );

            await connection.commit();
            connection.release();

            res.status(201).json({
                success: true,
                message: 'Order created successfully',
                order_id: orderId,
                order_number: orderNumber,
                total_amount: totalAmount,
                payment_status: finalPaymentStatus,
                payment_method: payment_method,
                transaction_id: transactionId
            });
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to create order',
            error: error.message
        });
    }
};

// Get user orders
const getUserOrders = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const connection = await pool.getConnection();

        const [orders] = await connection.execute(
            `SELECT o.*, 
                    (SELECT COUNT(*) FROM order_items WHERE order_id = o.order_id) as item_count
             FROM orders o
             WHERE o.user_id = ?
             ORDER BY o.order_date DESC
             LIMIT ? OFFSET ?`,
            [userId, parseInt(limit), offset]
        );

        const [countResult] = await connection.execute(
            'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
            [userId]
        );

        connection.release();

        res.json({
            success: true,
            orders,
            total: countResult[0].total,
            page: parseInt(page),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve orders',
            error: error.message
        });
    }
};

// Get order details
const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        const connection = await pool.getConnection();

        const [orders] = await connection.execute(
            'SELECT * FROM orders WHERE order_id = ? AND user_id = ?',
            [id, userId]
        );

        if (orders.length === 0) {
            connection.release();
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const [items] = await connection.execute(
            `SELECT oi.*, p.product_name, p.image_url
             FROM order_items oi
             JOIN products p ON oi.product_id = p.product_id
             WHERE oi.order_id = ?`,
            [id]
        );

        connection.release();

        res.json({
            success: true,
            order: orders[0],
            items
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve order',
            error: error.message
        });
    }
};

// Update order status (Admin only)
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status, tracking_number } = req.body;

        if (!['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        const connection = await pool.getConnection();

        await connection.execute(
            'UPDATE orders SET order_status = ?, tracking_number = ? WHERE order_id = ?',
            [order_status, tracking_number || null, id]
        );

        connection.release();

        res.json({
            success: true,
            message: 'Order status updated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to update order status',
            error: error.message
        });
    }
};

// Get all orders (Admin only)
const getAllOrders = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let query = `SELECT o.*, CONCAT(u.first_name, ' ', u.last_name) as customer_name
                    FROM orders o
                    JOIN users u ON o.user_id = u.user_id`;
        const params = [];

        if (status) {
            query += ' WHERE o.order_status = ?';
            params.push(status);
        }

        query += ' ORDER BY o.order_date DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const connection = await pool.getConnection();
        const [orders] = await connection.execute(query, params);

        let countQuery = 'SELECT COUNT(*) as total FROM orders';
        const countParams = [];
        if (status) {
            countQuery += ' WHERE order_status = ?';
            countParams.push(status);
        }

        const [countResult] = await connection.execute(countQuery, countParams);
        connection.release();

        res.json({
            success: true,
            orders,
            total: countResult[0].total,
            page: parseInt(page),
            pages: Math.ceil(countResult[0].total / limit)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve orders',
            error: error.message
        });
    }
};

module.exports = {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    getAllOrders
};
