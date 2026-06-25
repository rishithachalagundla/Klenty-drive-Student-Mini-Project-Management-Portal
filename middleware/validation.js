const validateTask = (req, res, next) => {
  const { title, description, status, assignedTo } = req.body;
  const errors = {};

  // Check Title
  if (req.method === 'POST' || title !== undefined) {
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.title = 'Title is required and cannot be empty';
    } else if (title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters long';
    } else if (title.trim().length > 100) {
      errors.title = 'Title cannot exceed 100 characters';
    }
  }

  // Check Description
  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') {
      errors.description = 'Description must be a text value';
    } else if (description.trim().length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters';
    }
  }

  // Check Status
  if (status !== undefined) {
    const validStatuses = ['pending', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      errors.status = `Status must be one of: ${validStatuses.join(', ')}`;
    }
  }

  // Check Assigned To
  if (assignedTo !== undefined && assignedTo !== null) {
    if (typeof assignedTo !== 'string') {
      errors.assignedTo = 'Assigned Student name must be a text value';
    } else if (assignedTo.trim().length > 100) {
      errors.assignedTo = 'Student name cannot exceed 100 characters';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Server-side validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateTask
};
