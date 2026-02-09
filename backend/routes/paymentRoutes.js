const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/authMiddleware').roleMiddleware;

// All payment routes require authentication
router.use(authMiddleware);

// Process payment for an order
router.post(
    '/process',
    paymentController.validatePaymentMethod,
    paymentController.processPayment
);

// Get payment details by payment ID
router.get('/details/:payment_id', paymentController.getPaymentDetails);

// Get all payments for user's orders
router.get('/user-payments', paymentController.getUserPayments);

// Refund payment (admin only)
router.post(
    '/refund/:payment_id',
    roleMiddleware(['admin']),
    paymentController.refundPayment
);

// Get payment statistics (admin only)
router.get(
    '/admin/statistics',
    roleMiddleware(['admin']),
    paymentController.getPaymentStatistics
);

module.exports = router;
