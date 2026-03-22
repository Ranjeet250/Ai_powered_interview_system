import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Config from './models/Config.js';
import Interview from './models/Interview.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.warn('⚠️  MONGODB_URI not set. Backend running without database.');
      console.warn('   Set MONGODB_URI in backend/.env to enable data persistence.');
      return false;
    }
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB Atlas');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    return false;
  }
};

let dbConnected = false;

// Middleware to check DB connection
const requireDB = (req, res, next) => {
  if (!dbConnected) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  next();
};

// ============== ROUTES ==============

// GET /api/config — Retrieve saved config
app.get('/api/config', requireDB, async (req, res) => {
  try {
    const config = await Config.findOne().sort({ updatedAt: -1 });
    if (!config) {
      return res.status(404).json({ error: 'No config found' });
    }
    res.json({
      apiKey: config.apiKey,
      domain: config.domain,
      personality: config.personality,
      difficulty: config.difficulty,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/config — Save config
app.post('/api/config', requireDB, async (req, res) => {
  try {
    const { apiKey, domain, personality, difficulty } = req.body;

    let config = await Config.findOne();
    if (config) {
      config.apiKey = apiKey || config.apiKey;
      config.domain = domain || config.domain;
      config.personality = personality || config.personality;
      config.difficulty = difficulty || config.difficulty;
      config.updatedAt = new Date();
      await config.save();
    } else {
      config = await Config.create({ apiKey, domain, personality, difficulty });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/interviews — Get interview history
app.get('/api/interviews', requireDB, async (req, res) => {
  try {
    const interviews = await Interview.find()
      .sort({ timestamp: -1 })
      .limit(20);
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/interviews — Save an interview
app.post('/api/interviews', requireDB, async (req, res) => {
  try {
    const { domain, personality, difficulty, scores, report, timestamp } = req.body;
    const interview = await Interview.create({
      domain,
      personality,
      difficulty,
      scores,
      report,
      timestamp: timestamp || new Date(),
    });
    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/gemini-key — Return API key from env (internal use only)
app.get('/api/gemini-key', (req, res) => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return res.status(404).json({ error: 'API_KEY not set in backend/.env' });
  }
  res.json({ apiKey });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: dbConnected ? 'connected' : 'disconnected' });
});

// Start server
const start = async () => {
  dbConnected = await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    if (!dbConnected) {
      console.log('📝 To enable MongoDB, create backend/.env with MONGODB_URI');
    }
  });
};

start();
