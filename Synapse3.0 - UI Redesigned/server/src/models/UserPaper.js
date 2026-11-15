import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const userPaperSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  paper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper', required: true },
  tags: { type: [String], default: [] },
  notes: { type: [noteSchema], default: [] },
  pdfUrl: { type: String, default: '' },
  pdfPublicId: { type: String, default: '' },
  collections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Collection' }],
  savedAt: { type: Date, default: Date.now },
});

userPaperSchema.index({ user: 1, paper: 1 }, { unique: true });

export const UserPaper = mongoose.model('UserPaper', userPaperSchema);
