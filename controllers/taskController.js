const { getTaskRepository } = require('../config/db');

const getTasks = async (req, res, next) => {
  try {
    const { search, status, sort } = req.query;
    const repo = getTaskRepository();
    const tasks = await repo.getAll({ search, status, sort });
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const repo = getTaskRepository();
    const task = await repo.getById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${id} not found`
      });
    }
    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const repo = getTaskRepository();
    const task = await repo.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const repo = getTaskRepository();
    const updatedTask = await repo.update(id, req.body);
    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${id} not found`
      });
    }
    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const repo = getTaskRepository();
    const success = await repo.delete(id);
    if (!success) {
      return res.status(404).json({
        success: false,
        message: `Task with ID ${id} not found`
      });
    }
    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const repo = getTaskRepository();
    const stats = await repo.getStats();
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats
};
