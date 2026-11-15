import mongoose from 'mongoose';

const paperSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  authors: { type: [String], default: [] },
  abstract: { type: String, default: '' },
  year: { type: Number, default: null },
  venue: { type: String, default: '' },
  doi: { type: String, default: '' },
  arxivId: { type: String, default: '' },
  semanticScholarId: { type: String, index: true, unique: true, sparse: true },
  externalUrl: { type: String, default: '' },
  citationCount: { type: Number, default: 0 },
  referenceCount: { type: Number, default: 0 },
  aiSummary: { type: String, default: '' },
  aiKeyContributions: { type: [String], default: [] },
  aiSummaryGeneratedAt: { type: Date, default: null },
  referencesFetchedAt: { type: Date, default: null },
  citationsFetchedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

paperSchema.index({ title: 'text', abstract: 'text' });

export const Paper = mongoose.model('Paper', paperSchema);
