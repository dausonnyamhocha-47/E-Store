const pool = require('../config/database');

// Process payment for an order
async function processPayment(req, res, next) {
    try {
        const { order_id, payment_method, payment_details, amount } = req.body;
        const user_id = req.user.user_id;

        // Validate input
        if (!order_id || !payment_method || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Missing required payment information'
            });
        }

        // Verify order exists and belongs to user
        const [orders] = await pool.execute(
            'SELECT * FROM orders WHERE order_id = ? AND user_id = ?',
            [order_id, user_id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const order = orders[0];

        // Validate payment amount matches order total
        if (parseFloat(amount) !== parseFloat(order.total_amount)) {
            return res.status(400).json({
                success: false,
                message: 'Payment amount does not match order total'
            });
        }

        // Process payment based on method
        const paymentResult = await processPaymentByMethod(
            payment_method,
            payment_details,
            amount,
            order_id
        );

        if (!paymentResult.success) {
            return res.status(400).json({
                success: false,
                message: paymentResult.message
            });
        }

        // Store payment record in database
        const transactionId = `TXN-${Date.now()}-${order_id}`;
        const [paymentResult_db] = await pool.execute(
            `INSERT INTO payments 
            (order_id, payment_method, amount, transaction_id, payment_status, payment_reference, created_at)
            VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [order_id, payment_method, amount, transactionId, 'completed', paymentResult.reference]
        );

        // Update order payment status
        await pool.execute(
            'UPDATE orders SET payment_status = ? WHERE order_id = ?',
            ['completed', order_id]
        );

        res.json({
            success: true,
            message: 'Payment processed successfully',
            payment_id: paymentResult_db.insertId,
            transaction_id: transactionId,
            order_id: order_id
        });
    } catch (error) {
        next(error);
    }
}

// Process payment based on payment method
async function processPaymentByMethod(method, details, amount, orderId) {
    switch(method) {
        case 'credit_card':
        case 'debit_card':
            return processPrincipalCardPayment(details, amount, orderId);
        case 'bank_transfer':
            return {
                success: true,
                message: 'Bank transfer initiated',
                reference: `BANK-${Date.now()}`
            };
        case 'mobile_wallet':
            return processMobileWalletPayment(details, amount, orderId);
        case 'tanzania_mobile_money':
            return processTanzaniaMobileMoneyPayment(details, amount, orderId);
        case 'paypal':
            return {
                success: true,
                message: 'PayPal payment initiated',
                reference: `PAYPAL-${Date.now()}`
            };
        case 'cash_on_delivery':
            return {
                success: true,
                message: 'Cash on delivery order confirmed',
                reference: `COD-${Date.now()}`
            };
        default:
            return {
                success: false,
                message: 'Invalid payment method'
            };
    }
}

// Process card payment (simulated)
function processPrincipalCardPayment(details, amount, orderId) {
    try {
        // Validate card details
        if (!details.cardholder_name || !details.card_number || !details.expiry_date || !details.cvv) {
            return {
                success: false,
                message: 'Invalid card details'
            };
        }

        // Simulate card validation (in production, use payment gateway like Stripe)
        const cardNumber = details.card_number;
        if (cardNumber.length < 4) {
            return {
                success: false,
                message: 'Invalid card number'
            };
        }

        // Validate CVV
        if (details.cvv.length < 3 || details.cvv.length > 4) {
            return {
                success: false,
                message: 'Invalid CVV'
            };
        }

        // Simulate fraud check (in production, implement real fraud detection)
        if (amount > 10000) {
            return {
                success: false,
                message: 'Payment exceeds limit. Please contact support.'
            };
        }

        // Simulate processing
        return {
            success: true,
            message: 'Card payment processed',
            reference: `CARD-${Date.now()}`,
            last_4_digits: details.card_number.slice(-4)
        };
    } catch (error) {
        return {
            success: false,
            message: 'Card processing failed: ' + error.message
        };
    }
}

// Process mobile wallet payment (simulated)
function processMobileWalletPayment(details, amount, orderId) {
    try {
        if (!details.wallet_provider) {
            return {
                success: false,
                message: 'Wallet provider not specified'
            };
        }

        const validProviders = ['apple_pay', 'google_pay', 'samsung_pay'];
        if (!validProviders.includes(details.wallet_provider)) {
            return {
                success: false,
                message: 'Invalid wallet provider'
            };
        }

        return {
            success: true,
            message: `${details.wallet_provider} payment processed`,
            reference: `WALLET-${Date.now()}`,
            provider: details.wallet_provider
        };
    } catch (error) {
        return {
            success: false,
            message: 'Wallet payment failed: ' + error.message
        };
    }
}

// Process Tanzania mobile money payment
function processTanzaniaMobileMoneyPayment(details, amount, orderId) {
    try {
        if (!details.provider || !details.phone_number) {
            return {
                success: false,
                message: 'Mobile money provider and phone number required'
            };
        }

        const validProviders = ['m_pesa', 'mixx_by_yas', 'airtel_money', 'halopesa'];
        if (!validProviders.includes(details.provider)) {
            return {
                success: false,
                message: 'Invalid Tanzania mobile money provider'
            };
        }

        // Validate phone number format (Tanzania)
        const phoneRegex = /^(\+255|0)[67]\d{8}$/;
        if (!phoneRegex.test(details.phone_number.replace(/\s/g, ''))) {
            return {
                success: false,
                message: 'Invalid Tanzania phone number format'
            };
        }

        // Validate amount
        if (amount > 50000) {
            return {
                success: false,
                message: 'Amount exceeds Tanzania mobile money daily limit. Please use bank transfer or contact support.'
            };
        }

        const providerNames = {
            'm_pesa': 'M-Pesa',
            'mixx_by_yas': 'Mixx by Yas',
            'airtel_money': 'Airtel Money',
            'halopesa': 'Halopesa'
        };

        return {
            success: true,
            message: `${providerNames[details.provider]} payment initiated`,
            reference: `TZMM-${Date.now()}`,
            provider: details.provider,
            provider_name: providerNames[details.provider],
            phone_number: details.phone_number.slice(-9) // Only last 9 digits for reference
        };
    } catch (error) {
        return {
            success: false,
            message: 'Tanzania mobile money payment failed: ' + error.message
        };
    }
}

// Get payment details by payment ID
async function getPaymentDetails(req, res, next) {
    try {
        const { payment_id } = req.params;
        const user_id = req.user.user_id;

        // Get payment and verify it belongs to user's order
        const [payments] = await pool.execute(
            `SELECT p.*, o.user_id 
            FROM payments p 
            JOIN orders o ON p.order_id = o.order_id 
            WHERE p.payment_id = ? AND o.user_id = ?`,
            [payment_id, user_id]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.json({
            success: true,
            data: payments[0]
        });
    } catch (error) {
        next(error);
    }
}

// Get all payments for user's orders
async function getUserPayments(req, res, next) {
    try {
        const user_id = req.user.user_id;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const [payments] = await pool.execute(
            `SELECT p.*, o.order_number, o.total_amount 
            FROM payments p 
            JOIN orders o ON p.order_id = o.order_id 
            WHERE o.user_id = ? 
            ORDER BY p.created_at DESC 
            LIMIT ? OFFSET ?`,
            [user_id, parseInt(limit), offset]
        );

        // Get total count
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as count 
            FROM payments p 
            JOIN orders o ON p.order_id = o.order_id 
            WHERE o.user_id = ?`,
            [user_id]
        );

        const totalPages = Math.ceil(countResult[0].count / limit);

        res.json({
            success: true,
            data: payments,
            pagination: {
                current_page: parseInt(page),
                total_pages: totalPages,
                total_records: countResult[0].count,
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

// Refund payment (admin only)
async function refundPayment(req, res, next) {
    try {
        const { payment_id } = req.params;
        const { reason } = req.body;

        // Verify payment exists
        const [payments] = await pool.execute(
            'SELECT * FROM payments WHERE payment_id = ?',
            [payment_id]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        const payment = payments[0];

        // Check if payment can be refunded
        if (payment.payment_status === 'refunded') {
            return res.status(400).json({
                success: false,
                message: 'Payment already refunded'
            });
        }

        if (payment.payment_status === 'failed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot refund a failed payment'
            });
        }

        // Update payment status to refunded
        await pool.execute(
            'UPDATE payments SET payment_status = ?, payment_reference = ? WHERE payment_id = ?',
            ['refunded', reason || 'Admin refund', payment_id]
        );

        // Update order payment status
        await pool.execute(
            'UPDATE orders SET payment_status = ? WHERE order_id = ?',
            ['refunded', payment.order_id]
        );

        res.json({
            success: true,
            message: 'Payment refunded successfully',
            payment_id: payment_id
        });
    } catch (error) {
        next(error);
    }
}

// Validate payment method
function validatePaymentMethod(req, res, next) {
    try {
        const { payment_method, payment_details, amount } = req.body;

        if (!payment_method) {
            return res.status(400).json({
                success: false,
                message: 'Payment method is required'
            });
        }

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid amount is required'
            });
        }

        const validMethods = ['credit_card', 'debit_card', 'bank_transfer', 'mobile_wallet', 'paypal', 'cash_on_delivery', 'tanzania_mobile_money'];
        if (!validMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        // Validate specific payment details based on method
        if ((payment_method === 'credit_card' || payment_method === 'debit_card') && payment_details) {
            if (!payment_details.cardholder_name || !payment_details.card_number || !payment_details.expiry_date || !payment_details.cvv) {
                return res.status(400).json({
                    success: false,
                    message: 'Incomplete card details'
                });
            }
        }

        if (payment_method === 'mobile_wallet' && payment_details) {
            if (!payment_details.wallet_provider) {
                return res.status(400).json({
                    success: false,
                    message: 'Wallet provider is required'
                });
            }
        }

        if (payment_method === 'tanzania_mobile_money' && payment_details) {
            if (!payment_details.provider || !payment_details.phone_number) {
                return res.status(400).json({
                    success: false,
                    message: 'Mobile money provider and phone number are required'
                });
            }
        }

        next();
    } catch (error) {
        next(error);
    }
}

// Get payment statistics (admin only)
async function getPaymentStatistics(req, res, next) {
    try {
        const [stats] = await pool.execute(
            `SELECT 
            payment_method,
            COUNT(*) as transaction_count,
            SUM(amount) as total_amount,
            AVG(amount) as average_amount
            FROM payments 
            WHERE DATE(payment_date) >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            GROUP BY payment_method
            ORDER BY total_amount DESC`
        );

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    processPayment,
    getPaymentDetails,
    getUserPayments,
    refundPayment,
    validatePaymentMethod,
    getPaymentStatistics
};
