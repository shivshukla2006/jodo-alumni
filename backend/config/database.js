const { Pool } = require('pg');
const mongoose = require('mongoose');
require('dotenv').config();

// ✅ PostgreSQL Connection Pool (for structured data)
const pgPool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: process.env.PG_PORT || 5432,
  database: process.env.PG_DATABASE || 'alumnidb',
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'sak23cs13', 
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// 🧩 PostgreSQL Connection Events
pgPool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pgPool.on('error', (err) => {
  console.error('❌ PostgreSQL connection error:', err.message);
});

// ✅ MongoDB Connection (for chat, logs, events)
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jodoalumni', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB database');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err.message);
});

module.exports = { pgPool, connectMongoDB };
