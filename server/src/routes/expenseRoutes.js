const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpenseStatus,
  seedExpenses,
} = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Students view own expenses; Admin views all expenses
router.get('/', getExpenses);

// Admin-only billing & status updates
router.post('/', authorizeRoles('admin'), createExpense);
router.post('/seed', authorizeRoles('admin'), seedExpenses);
router.put('/:id/status', authorizeRoles('admin'), updateExpenseStatus);

module.exports = router;
