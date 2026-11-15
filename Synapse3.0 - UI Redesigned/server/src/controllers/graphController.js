import { Paper } from '../models/Paper.js';
import { Citation } from '../models/Citation.js';
import { UserPaper } from '../models/UserPaper.js';
import { Collection } from '../models/Collection.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getCitations, getReferences } from '../services/semanticScholarService.js';

const REFETCH_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_EXPAND_RESULTS = 30;

async function upsertStubPaper(normalized) {
  if (!normalized.semanticScholarId) return null;
  const existing = await Paper.findOneAndUpdate(
    { semanticScholarId: normalized.semanticScholarId },
    {
      $setOnInsert: {
        title: normalized.title,
        authors: normalized.authors,
        abstract: normalized.abstract,
        year: normalized.year,
        venue: normalized.venue,
        doi: normalized.doi,
        arxivId: normalized.arxivId,
        semanticScholarId: normalized.semanticScholarId,
        externalUrl: normalized.externalUrl,
        citationCount: normalized.citationCount,
        referenceCount: normalized.referenceCount,
        createdAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );
  return existing;
}

function serializeNode(paper, userPaper) {
  return {
    id: String(paper._id),
    title: paper.title,
    authors: paper.authors,
    year: paper.year,
    venue: paper.venue,
    citationCount: paper.citationCount,
    referenceCount: paper.referenceCount,
    semanticScholarId: paper.semanticScholarId,
    isSaved: Boolean(userPaper),
    tags: userPaper?.tags || [],
    collections: userPaper?.collections?.map(String) || [],
  };
}

export const expandPaper = asyncHandler(async (req, res) => {
  const paper = await Paper.findById(req.params.id);
  if (!paper) throw ApiError.notFound("This paper doesn't exist.");
  if (!paper.semanticScholarId) {
    return res.json({
      nodes: [],
      edges: [],
      message: 'This paper was added manually and has no Semantic Scholar record to expand from.',
    });
  }

  const now = Date.now();
  const needsRefs = !paper.referencesFetchedAt || now - paper.referencesFetchedAt.getTime() > REFETCH_COOLDOWN_MS;
  const needsCites = !paper.citationsFetchedAt || now - paper.citationsFetchedAt.getTime() > REFETCH_COOLDOWN_MS;

  const newPapers = [];
  const newEdges = [];

  if (needsRefs) {
    const references = await getReferences(paper.semanticScholarId, MAX_EXPAND_RESULTS);
    for (const ref of references) {
      const stub = await upsertStubPaper(ref);
      if (!stub) continue;
      newPapers.push(stub);
      const edge = await Citation.findOneAndUpdate(
        { citingPaper: paper._id, citedPaper: stub._id },
        { $setOnInsert: { createdAt: new Date() } },
        { upsert: true, new: true }
      );
      newEdges.push(edge);
    }
    paper.referencesFetchedAt = new Date();
  }

  if (needsCites) {
    const citations = await getCitations(paper.semanticScholarId, MAX_EXPAND_RESULTS);
    for (const citing of citations) {
      const stub = await upsertStubPaper(citing);
      if (!stub) continue;
      newPapers.push(stub);
      const edge = await Citation.findOneAndUpdate(
        { citingPaper: stub._id, citedPaper: paper._id },
        { $setOnInsert: { createdAt: new Date() } },
        { upsert: true, new: true }
      );
      newEdges.push(edge);
    }
    paper.citationsFetchedAt = new Date();
  }

  await paper.save();

  const uniquePapers = Array.from(new Map(newPapers.map((p) => [String(p._id), p])).values());
  const userPapers = await UserPaper.find({
    user: req.user._id,
    paper: { $in: uniquePapers.map((p) => p._id) },
  });
  const userPaperMap = new Map(userPapers.map((up) => [String(up.paper), up]));

  res.json({
    nodes: uniquePapers.map((p) => serializeNode(p, userPaperMap.get(String(p._id)))),
    edges: newEdges.map((e) => ({
      id: String(e._id),
      source: String(e.citingPaper),
      target: String(e.citedPaper),
    })),
  });
});

export const getGraph = asyncHandler(async (req, res) => {
  const { paperId } = req.params;
  const depth = Math.min(3, Math.max(1, parseInt(req.query.depth, 10) || 1));

  const root = await Paper.findById(paperId);
  if (!root) throw ApiError.notFound("This paper doesn't exist.");

  const visitedIds = new Set([String(root._id)]);
  let frontier = [root._id];
  const edgesSeen = new Set();
  const allEdges = [];

  for (let hop = 0; hop < depth; hop += 1) {
    if (frontier.length === 0) break;
    const edges = await Citation.find({
      $or: [{ citingPaper: { $in: frontier } }, { citedPaper: { $in: frontier } }],
    });

    const nextFrontier = [];
    for (const edge of edges) {
      const key = String(edge._id);
      if (!edgesSeen.has(key)) {
        edgesSeen.add(key);
        allEdges.push(edge);
      }
      for (const id of [edge.citingPaper, edge.citedPaper]) {
        const idStr = String(id);
        if (!visitedIds.has(idStr)) {
          visitedIds.add(idStr);
          nextFrontier.push(id);
        }
      }
    }
    frontier = nextFrontier;
  }

  const papers = await Paper.find({ _id: { $in: Array.from(visitedIds) } });
  const userPapers = await UserPaper.find({ user: req.user._id, paper: { $in: Array.from(visitedIds) } });
  const userPaperMap = new Map(userPapers.map((up) => [String(up.paper), up]));

  res.json({
    nodes: papers.map((p) => serializeNode(p, userPaperMap.get(String(p._id)))),
    edges: allEdges.map((e) => ({
      id: String(e._id),
      source: String(e.citingPaper),
      target: String(e.citedPaper),
    })),
  });
});

export const getCollectionGraph = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.collectionId, user: req.user._id });
  if (!collection) throw ApiError.notFound("This collection doesn't exist.");

  const userPapers = await UserPaper.find({ user: req.user._id, collections: collection._id }).populate('paper');
  const paperIds = userPapers.map((up) => up.paper._id);

  const edges = await Citation.find({
    citingPaper: { $in: paperIds },
    citedPaper: { $in: paperIds },
  });

  res.json({
    nodes: userPapers.filter((up) => up.paper).map((up) => serializeNode(up.paper, up)),
    edges: edges.map((e) => ({
      id: String(e._id),
      source: String(e.citingPaper),
      target: String(e.citedPaper),
    })),
  });
});
