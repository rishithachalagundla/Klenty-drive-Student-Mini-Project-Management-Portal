const mongoose = require('mongoose');
const InMemoryRepository = require('../repositories/InMemoryRepository');
const MongoRepository = require('../repositories/MongoRepository');
const SequelizeRepository = require('../repositories/SequelizeRepository');

let activeRepository = InMemoryRepository; // fallback default

async function connectDB() {
  const dbType = (process.env.DB_TYPE || 'memory').toLowerCase();
  
  if (dbType === 'mongodb') {
    try {
      const uri = process.env.MONGODB_URI;
      if (!uri) throw new Error('MONGODB_URI environment variable is missing');
      console.log('Attempting to connect to MongoDB...');
      
      // Connect to mongoose
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000 // 5 seconds timeout
      });
      
      console.log('MongoDB connected successfully!');
      activeRepository = MongoRepository;
      activeRepository.init();
      return;
    } catch (err) {
      console.error(`MongoDB connection failed: ${err.message}`);
      console.warn('⚠️ WARNING: Failed to connect to MongoDB. Falling back to IN-MEMORY DATABASE!');
      activeRepository = InMemoryRepository;
      return;
    }
  }

  if (dbType === 'mysql' || dbType === 'postgres') {
    try {
      const host = process.env.DB_HOST || 'localhost';
      const defaultPort = dbType === 'mysql' ? 3306 : 5432;
      const port = parseInt(process.env.DB_PORT, 10) || defaultPort;
      const dbName = process.env.DB_NAME || 'student_projects';
      const user = process.env.DB_USER || 'root';
      const pass = process.env.DB_PASS || '';

      console.log(`Attempting to connect to ${dbType.toUpperCase()} database on ${host}:${port}...`);
      
      await SequelizeRepository.init(dbType, host, port, dbName, user, pass);
      
      console.log(`${dbType.toUpperCase()} database connected and tables synchronized!`);
      activeRepository = SequelizeRepository;
      return;
    } catch (err) {
      console.error(`${dbType.toUpperCase()} connection failed: ${err.message}`);
      console.warn(`⚠️ WARNING: Failed to connect to ${dbType.toUpperCase()}. Falling back to IN-MEMORY DATABASE!`);
      activeRepository = InMemoryRepository;
      return;
    }
  }

  console.log('ℹ️ DB_TYPE is set to "memory" or unspecified. Initializing IN-MEMORY DATABASE (no setup required).');
  activeRepository = InMemoryRepository;
}

module.exports = {
  connectDB,
  getTaskRepository: () => activeRepository
};
