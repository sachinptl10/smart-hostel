const express = require('express');
const router = express.Router();
const {
  getMessOverview,
  upsertDayMenu,
  addMessExpense,
  submitFeedback,
  seedMessData,
  getMealPreferences,
  updateMealPreference,
} = require('../controllers/messController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Shared read access
router.get('/', getMessOverview);
router.post('/seed', seedMessData);

// Meal opt-in / skip tracking (Food waste reduction)
router.get('/preferences', getMealPreferences);
router.put('/preferences', authorizeRoles('student', 'admin'), updateMealPreference);

// Student & Admin: submit feedback
router.post('/feedback', authorizeRoles('student', 'admin'), submitFeedback);

// Admin-only: manage weekly menu & monthly mess expenses
router.put('/menu/:dayOfWeek', authorizeRoles('admin'), upsertDayMenu);
router.post('/expenses', authorizeRoles('admin'), addMessExpense);

module.exports = router;
