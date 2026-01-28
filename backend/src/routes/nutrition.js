const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    createNutritionPlan,
    getNutritionPlans,
    getNutritionPlan,
    updateNutritionPlan,
    deleteNutritionPlan
} = require('../controllers/nutritionController');

const { checkGymSubscription } = require('../middleware/gymMiddleware');

router.use(authenticate);

router.post('/', checkGymSubscription, createNutritionPlan);
router.get('/', getNutritionPlans);
router.get('/:id', getNutritionPlan);
router.put('/:id', checkGymSubscription, updateNutritionPlan);
router.delete('/:id', checkGymSubscription, deleteNutritionPlan);

module.exports = router;
