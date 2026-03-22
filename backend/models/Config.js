import mongoose from 'mongoose';

const configSchema = new mongoose.Schema({
  apiKey: {
    type: String,
    required: true,
  },
  domain: String,
  personality: String,
  difficulty: String,
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// We keep a single config doc (singleton pattern)
configSchema.statics.getOrCreate = async function () {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({ apiKey: '' });
  }
  return config;
};

export default mongoose.model('Config', configSchema);
