import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  domain: {
    type: String,
    required: true,
  },
  personality: {
    type: String,
    required: true,
  },
  difficulty: {
    type: String,
    default: 'moderate',
  },
  scores: {
    type: [Number],
    default: [],
  },
  report: {
    overallScore: Number,
    strengths: [String],
    weaknesses: [String],
    areasToImprove: [String],
    suggestedTopics: [String],
    finalComments: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Interview', interviewSchema);
