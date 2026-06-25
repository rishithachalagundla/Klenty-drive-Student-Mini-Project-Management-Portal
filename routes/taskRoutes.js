const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { validateTask } = require('../middleware/validation');

// Route for getting task statistics (dashboard)
router.get('/stats', taskController.getStats);

// Base task routes
router.route('/')
  .get(taskController.getTasks)
  .post(validateTask, taskController.createTask);

router.route('/:id')
  .get(taskController.getTaskById)
  .put(validateTask, taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
