const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  assignedTo: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

class MongoRepository {
  constructor() {
    this.TaskModel = null;
  }

  init() {
    if (!this.TaskModel) {
      // Check if model already compiled to prevent mongoose OverwriteModelError
      this.TaskModel = mongoose.models.Task || mongoose.model('Task', TaskSchema);
    }
  }

  serialize(task) {
    if (!task) return null;
    const obj = task.toObject ? task.toObject() : task;
    return {
      id: obj._id.toString(),
      title: obj.title,
      description: obj.description,
      status: obj.status,
      assignedTo: obj.assignedTo,
      createdAt: obj.createdAt,
      updatedAt: obj.updatedAt
    };
  }

  async getAll({ search, status, sort }) {
    this.init();
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (status && status !== 'all') {
      query.status = status;
    }
    const sortOrder = sort === 'oldest' ? 1 : -1;
    const tasks = await this.TaskModel.find(query).sort({ createdAt: sortOrder });
    return tasks.map(t => this.serialize(t));
  }

  async getById(id) {
    this.init();
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const task = await this.TaskModel.findById(id);
    return this.serialize(task);
  }

  async create(data) {
    this.init();
    const task = new this.TaskModel({
      title: data.title,
      description: data.description,
      status: data.status,
      assignedTo: data.assignedTo
    });
    const saved = await task.save();
    return this.serialize(saved);
  }

  async update(id, data) {
    this.init();
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const task = await this.TaskModel.findById(id);
    if (!task) return null;

    if (data.title !== undefined) task.title = data.title;
    if (data.description !== undefined) task.description = data.description;
    if (data.status !== undefined) task.status = data.status;
    if (data.assignedTo !== undefined) task.assignedTo = data.assignedTo;

    const updated = await task.save();
    return this.serialize(updated);
  }

  async delete(id) {
    this.init();
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const res = await this.TaskModel.deleteOne({ _id: id });
    return res.deletedCount > 0;
  }

  async getStats() {
    this.init();
    const stats = await this.TaskModel.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = { total: 0, pending: 0, in_progress: 0, completed: 0 };
    stats.forEach(item => {
      const key = item._id;
      if (key === 'pending') result.pending = item.count;
      else if (key === 'in_progress') result.in_progress = item.count;
      else if (key === 'completed') result.completed = item.count;
    });

    result.total = result.pending + result.in_progress + result.completed;
    return result;
  }
}

module.exports = new MongoRepository();
