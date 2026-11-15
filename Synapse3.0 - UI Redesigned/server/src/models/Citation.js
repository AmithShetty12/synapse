import mongoose from 'mongoose';

const citationSchema = new mongoose.Schema({
  citingPaper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper', required: true },
  citedPaper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper', required: true },
  createdAt: { type: Date, default: Date.now },
});

citationSchema.index({ citingPaper: 1, citedPaper: 1 }, { unique: true });

export const Citation = mongoose.model('Citation', citationSchema);
