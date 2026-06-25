const { v4: uuidv4 } = require('uuid');

class InMemoryRepository {
  constructor() {
    this.tasks = [
      {
        id: uuidv4(),
        title: "Setup Project Repository",
        description: "Initialize git repository, frontend (Vite+React) and backend (Express) folder structure.",
        status: "completed",
        assignedTo: "Alice Smith",
        createdAt: new Date(Date.now() - 3600000 * 24 * 3), // 3 days ago
        updatedAt: new Date(Date.now() - 3600000 * 24 * 3)
      },
      {
        id: uuidv4(),
        title: "Design Database Schemas",
        description: "Draft SQL tables and MongoDB collections to support multi-database integration.",
        status: "in_progress",
        assignedTo: "Bob Johnson",
        createdAt: new Date(Date.now() - 3600000 * 24 * 2), // 2 days ago
        updatedAt: new Date(Date.now() - 3600000 * 24 * 1)
      },
      {
        id: uuidv4(),
        title: "API Endpoint Validation",
        description: "Implement server-side validators and test with HTTP clients.",
        status: "pending",
        assignedTo: "Charlie Davis",
        createdAt: new Date(Date.now() - 3600000 * 12), // 12 hours ago
        updatedAt: new Date(Date.now() - 3600000 * 12)
      }
    ];
  }

  async getAll({ search, status, sort }) {
    let filtered = [...this.tasks];
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(t => 
        (t.title && t.title.toLowerCase().includes(q)) || 
        (t.description && t.description.toLowerCase().includes(q))
      );
    }
    if (status && status !== 'all') {
      filtered = filtered.filter(t => t.status === status);
    }
    // Sorting: default newest first
    filtered.sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sort === 'oldest' ? timeA - timeB : timeB - timeA;
    });
    return filtered;
  }

  async getById(id) {
    return this.tasks.find(t => t.id === id) || null;
  }

  async create(data) {
    const task = {
      id: uuidv4(),
      title: data.title,
      description: data.description || '',
      status: data.status || 'pending',
      assignedTo: data.assignedTo || '',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tasks.push(task);
    return task;
  }

  async update(id, data) {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    const updated = {
      ...this.tasks[idx],
      title: data.title !== undefined ? data.title : this.tasks[idx].title,
      description: data.description !== undefined ? data.description : this.tasks[idx].description,
      status: data.status !== undefined ? data.status : this.tasks[idx].status,
      assignedTo: data.assignedTo !== undefined ? data.assignedTo : this.tasks[idx].assignedTo,
      updatedAt: new Date()
    };
    this.tasks[idx] = updated;
    return updated;
  }

  async delete(id) {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx === -1) return false;
    this.tasks.splice(idx, 1);
    return true;
  }

  async getStats() {
    const total = this.tasks.length;
    const pending = this.tasks.filter(t => t.status === 'pending').length;
    const in_progress = this.tasks.filter(t => t.status === 'in_progress').length;
    const completed = this.tasks.filter(t => t.status === 'completed').length;
    return { total, pending, in_progress, completed };
  }
}

module.exports = new InMemoryRepository();
