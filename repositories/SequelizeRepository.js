const { Sequelize, DataTypes, Op } = require('sequelize');

class SequelizeRepository {
  constructor() {
    this.sequelize = null;
    this.TaskModel = null;
  }

  async init(dialect, host, port, dbName, user, pass) {
    if (this.sequelize) return;

    this.sequelize = new Sequelize(dbName, user, pass, {
      host: host,
      port: port,
      dialect: dialect, // 'mysql' or 'postgres'
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    });

    // Test connection
    await this.sequelize.authenticate();

    // Define Model
    this.TaskModel = this.sequelize.define('Task', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          len: [3, 255]
        }
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: ''
      },
      status: {
        type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
        defaultValue: 'pending',
        allowNull: false
      },
      assignedTo: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: ''
      }
    }, {
      tableName: 'tasks',
      timestamps: true
    });

    // Synchronize Database schema
    await this.sequelize.sync({ alter: true });
  }

  serialize(task) {
    if (!task) return null;
    return task.toJSON ? task.toJSON() : task;
  }

  async getAll({ search, status, sort }) {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');

    const where = {};
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }
    if (status && status !== 'all') {
      where.status = status;
    }

    const order = [['createdAt', sort === 'oldest' ? 'ASC' : 'DESC']];

    const tasks = await this.TaskModel.findAll({ where, order });
    return tasks.map(t => this.serialize(t));
  }

  async getById(id) {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');
    const task = await this.TaskModel.findByPk(id);
    return this.serialize(task);
  }

  async create(data) {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');
    const task = await this.TaskModel.create({
      title: data.title,
      description: data.description,
      status: data.status,
      assignedTo: data.assignedTo
    });
    return this.serialize(task);
  }

  async update(id, data) {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');
    const task = await this.TaskModel.findByPk(id);
    if (!task) return null;

    if (data.title !== undefined) task.title = data.title;
    if (data.description !== undefined) task.description = data.description;
    if (data.status !== undefined) task.status = data.status;
    if (data.assignedTo !== undefined) task.assignedTo = data.assignedTo;

    const updated = await task.save();
    return this.serialize(updated);
  }

  async delete(id) {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');
    const deleted = await this.TaskModel.destroy({ where: { id } });
    return deleted > 0;
  }

  async getStats() {
    if (!this.TaskModel) throw new Error('SequelizeRepository not initialized');
    
    const stats = await this.TaskModel.findAll({
      attributes: [
        'status',
        [this.sequelize.fn('COUNT', this.sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const result = { total: 0, pending: 0, in_progress: 0, completed: 0 };
    stats.forEach(item => {
      const data = item.get({ plain: true });
      const statusKey = data.status;
      const countVal = parseInt(data.count, 10) || 0;
      if (statusKey === 'pending') result.pending = countVal;
      else if (statusKey === 'in_progress') result.in_progress = countVal;
      else if (statusKey === 'completed') result.completed = countVal;
    });

    result.total = result.pending + result.in_progress + result.completed;
    return result;
  }
}

module.exports = new SequelizeRepository();
