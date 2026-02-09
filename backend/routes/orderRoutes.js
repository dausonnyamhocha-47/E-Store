// Order Routes
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

router.post('/', authMiddleware, orderController.createOrder);
router.get('/my-orders', authMiddleware, orderController.getUserOrders);
router.get('/:id', authMiddleware, orderController.getOrderById);
router.put('/:id/status', authMiddleware, roleMiddleware(['admin']), orderController.updateOrderStatus);
router.get('/', authMiddleware, roleMiddleware(['admin']), orderController.getAllOrders);

module.exports = router;
