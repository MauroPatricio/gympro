const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    createExercise,
    getExercises,
    getExercise,
    updateExercise,
    deleteExercise
} = require('../controllers/exerciseController');

const { checkGymSubscription } = require('../middleware/gymMiddleware');

router.use(authenticate);

router.post('/', checkGymSubscription, createExercise);
router.get('/', getExercises);
router.get('/:id', getExercise);
router.put('/:id', checkGymSubscription, updateExercise);
router.delete('/:id', checkGymSubscription, deleteExercise);

module.exports = router;
