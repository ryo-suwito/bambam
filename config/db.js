const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongod;

async function connectDB() {
  if (!mongod) {
    mongod = await MongoMemoryServer.create(); 
  }
  const uri = mongod.getUri();
  
  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to in-memory MongoDB');
  } catch (err) {
    console.error('DB connection error:', err);
    process.exit(1);
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
}

module.exports = { connectDB, disconnectDB };