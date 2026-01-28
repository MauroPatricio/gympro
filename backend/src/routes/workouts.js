const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    createWorkout,
    getWorkouts,
    getWorkout,
    updateWorkout,
    deleteWorkout,
    logWorkoutProgress
} = require('../controllers/workoutController');

const { checkGymSubscription } = require('../middleware/gymMiddleware');

router.use(authenticate);

router.post('/', checkGymSubscription, createWorkout);
router.get('/', getWorkouts);
router.get('/:id', getWorkout);
router.put('/:id', checkGymSubscription, updateWorkout);
router.put('/:id/progress', logWorkoutProgress);
router.delete('/:id', checkGymSubscription, deleteWorkout);

module.exports = router;
