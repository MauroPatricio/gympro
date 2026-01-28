const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { checkGymSubscription } = require('../middleware/gymMiddleware');
const {
    createPlan,
    getPlans,
    updatePlan,
    deletePlan
} = require('../controllers/planController');

// All routes require authentication
router.use(authenticate);

// Public (within gym) routes
router.get('/', getPlans);

// Management routes
router.post('/', authorize('admin', 'owner', 'manager'), checkGymSubscription, createPlan);
router.put('/:id', authorize('admin', 'owner', 'manager'), checkGymSubscription, updatePlan);
router.delete('/:id', authorize('admin', 'owner', 'manager'), checkGymSubscription, deletePlan);

module.exports = router;
