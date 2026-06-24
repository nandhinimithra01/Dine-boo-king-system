const mongoose = require('mongoose');
const { getFallbackModel } = require('../utils/dbFallback');

let isConnected = false;

const connectDB = async () => {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 2000,
      });
      isConnected = true;
      console.log('MongoDB Connected successfully.');
      return;
    } catch (err) {
      console.warn('MongoDB connection failed. Switching to JSON File Fallback Mode...');
    }
  } else {
    console.warn('MONGO_URI not specified. Switching to JSON File Fallback Mode...');
  }
  process.env.USE_FALLBACK = 'true';
};

const getModel = (modelName, mongooseSchema, collectionName) => {
  // Register the schema with mongoose if it's not already registered
  let mongooseModel;
  try {
    if (mongoose.models[modelName]) {
      mongooseModel = mongoose.model(modelName);
    } else {
      mongooseModel = mongoose.model(modelName, mongooseSchema);
    }
  } catch (err) {
    // In fallback mode, mongoose initialization might fail or be bypassed, that's fine
  }

  return {
    find: (filter) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).find(filter);
      }
      return mongooseModel.find(filter);
    },
    findOne: (filter) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).findOne(filter);
      }
      return mongooseModel.findOne(filter);
    },
    findById: (id) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).findById(id);
      }
      return mongooseModel.findById(id);
    },
    findByIdAndUpdate: (id, update, options) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).findByIdAndUpdate(id, update, options);
      }
      return mongooseModel.findByIdAndUpdate(id, update, options);
    },
    create: (data) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).create(data);
      }
      return mongooseModel.create(data);
    },
    deleteOne: (filter) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).deleteOne(filter);
      }
      return mongooseModel.deleteOne(filter);
    },
    deleteMany: (filter) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).deleteMany(filter);
      }
      return mongooseModel.deleteMany(filter);
    },
    countDocuments: (filter) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).countDocuments(filter);
      }
      return mongooseModel.countDocuments(filter);
    },
    newInstance: (data) => {
      if (process.env.USE_FALLBACK === 'true') {
        return getFallbackModel(collectionName).instantiate(data);
      }
      return new mongooseModel(data);
    }
  };
};

module.exports = {
  connectDB,
  getModel,
  isConnected: () => isConnected
};
