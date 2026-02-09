// Category Routes
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryWithProducts);
router.post('/', authMiddleware, roleMiddleware(['admin']), categoryController.createCategory);

module.exports = router;
