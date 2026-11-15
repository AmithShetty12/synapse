import { z } from 'zod';
import { Collection } from '../models/Collection.js';
import { UserPaper } from '../models/UserPaper.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const collectionSchema = z.object({
  name: z.string().trim().min(1, 'Give your collection a name.').max(100),
  description: z.string().trim().max(500).optional(),
});

export const addPaperSchema = z.object({
  paperId: z.string().trim().min(1, 'A paperId is required.'),
});

function serializeCollection(collection, paperCount = 0) {
  return {
    id: collection._id,
    name: collection.name,
    description: collection.description,
    createdAt: collection.createdAt,
    paperCount,
  };
}

export const listCollections = asyncHandler(async (req, res) => {
  const collections = await Collection.find({ user: req.user._id }).sort({ createdAt: -1 });
  const counts = await UserPaper.aggregate([
    { $match: { user: req.user._id } },
    { $unwind: '$collections' },
    { $group: { _id: '$collections', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json({
    collections: collections.map((c) => serializeCollection(c, countMap.get(String(c._id)) || 0)),
  });
});

export const getCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");
  const paperCount = await UserPaper.countDocuments({ user: req.user._id, collections: collection._id });
  res.json({ collection: serializeCollection(collection, paperCount) });
});

export const createCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.create({
    user: req.user._id,
    name: req.body.name,
    description: req.body.description || '',
  });
  res.status(201).json({ collection: serializeCollection(collection, 0) });
});

export const updateCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");

  if (req.body.name !== undefined) collection.name = req.body.name;
  if (req.body.description !== undefined) collection.description = req.body.description;
  await collection.save();

  const paperCount = await UserPaper.countDocuments({ user: req.user._id, collections: collection._id });
  res.json({ collection: serializeCollection(collection, paperCount) });
});

export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");

  await UserPaper.updateMany({ user: req.user._id, collections: collection._id }, { $pull: { collections: collection._id } });
  await collection.deleteOne();

  res.json({ message: 'Collection deleted.' });
});

export const addPaperToCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");

  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.body.paperId });
  if (!userPaper) {
    throw ApiError.notFound('Save this paper to your library before adding it to a collection.');
  }

  if (!userPaper.collections.some((c) => String(c) === String(collection._id))) {
    userPaper.collections.push(collection._id);
    await userPaper.save();
  }

  res.status(201).json({ message: 'Added to collection.' });
});

export const removePaperFromCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");

  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.params.paperId });
  if (!userPaper) throw ApiError.notFound("You haven't saved this paper.");

  userPaper.collections = userPaper.collections.filter((c) => String(c) !== String(collection._id));
  await userPaper.save();

  res.json({ message: 'Removed from collection.' });
});
