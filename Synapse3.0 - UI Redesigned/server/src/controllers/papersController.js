import { z } from 'zod';
import { Paper } from '../models/Paper.js';
import { UserPaper } from '../models/UserPaper.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { lookupPaper, getPaperBySemanticScholarId } from '../services/semanticScholarService.js';
import { deletePdf } from '../services/cloudinaryService.js';

export const lookupSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter a DOI, arXiv ID, or paper title to look up.'),
});

export const savePaperSchema = z.object({
  semanticScholarId: z.string().trim().optional(),
  title: z.string().trim().min(1).optional(),
  authors: z.array(z.string()).optional(),
  abstract: z.string().optional(),
  year: z.number().int().nullable().optional(),
  venue: z.string().optional(),
  doi: z.string().optional(),
  arxivId: z.string().optional(),
  externalUrl: z.string().optional(),
  citationCount: z.number().int().optional(),
  referenceCount: z.number().int().optional(),
  tags: z.array(z.string()).optional(),
});

export const updateUserPaperSchema = z.object({
  tags: z.array(z.string()).optional(),
  addNote: z.string().trim().min(1).optional(),
});

function serializePaper(paper, userPaper) {
  return {
    id: paper._id,
    title: paper.title,
    authors: paper.authors,
    abstract: paper.abstract,
    year: paper.year,
    venue: paper.venue,
    doi: paper.doi,
    arxivId: paper.arxivId,
    semanticScholarId: paper.semanticScholarId,
    externalUrl: paper.externalUrl,
    citationCount: paper.citationCount,
    referenceCount: paper.referenceCount,
    aiSummary: paper.aiSummary,
    aiKeyContributions: paper.aiKeyContributions,
    aiSummaryGeneratedAt: paper.aiSummaryGeneratedAt,
    isSaved: Boolean(userPaper),
    tags: userPaper?.tags || [],
    notes: userPaper?.notes || [],
    pdfUrl: userPaper?.pdfUrl || '',
    collections: userPaper?.collections || [],
    savedAt: userPaper?.savedAt || null,
    userPaperId: userPaper?._id || null,
  };
}

export const lookup = asyncHandler(async (req, res) => {
  const { identifier } = req.body;
  const result = await lookupPaper(identifier);
  if (!result) {
    throw ApiError.notFound(
      "Couldn't find a paper matching that DOI, arXiv ID, or title. Double-check it, or add the paper manually."
    );
  }
  res.json({ preview: result });
});

export const listPapers = asyncHandler(async (req, res) => {
  const { search, tag, year, collection, page = '1', limit = '20' } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const userPaperFilter = { user: req.user._id };
  if (tag) userPaperFilter.tags = tag;
  if (collection) userPaperFilter.collections = collection;

  let userPapers = await UserPaper.find(userPaperFilter).populate('paper').sort({ savedAt: -1 });

  if (search) {
    const q = search.toLowerCase();
    userPapers = userPapers.filter(
      (up) =>
        up.paper?.title?.toLowerCase().includes(q) ||
        up.paper?.abstract?.toLowerCase().includes(q) ||
        up.paper?.authors?.some((a) => a.toLowerCase().includes(q))
    );
  }
  if (year) {
    userPapers = userPapers.filter((up) => String(up.paper?.year) === String(year));
  }

  userPapers = userPapers.filter((up) => up.paper);

  const total = userPapers.length;
  const start = (pageNum - 1) * limitNum;
  const pageItems = userPapers.slice(start, start + limitNum);

  res.json({
    papers: pageItems.map((up) => serializePaper(up.paper, up)),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

export const savePaper = asyncHandler(async (req, res) => {
  const body = req.body;
  let paper;

  if (body.semanticScholarId) {
    paper = await Paper.findOne({ semanticScholarId: body.semanticScholarId });
    if (!paper) {
      // If the client already has full metadata (e.g. from a /lookup preview
      // the user just confirmed), use it directly instead of re-fetching.
      if (body.title) {
        paper = await Paper.create({
          title: body.title,
          authors: body.authors || [],
          abstract: body.abstract || '',
          year: body.year ?? null,
          venue: body.venue || '',
          doi: body.doi || '',
          arxivId: body.arxivId || '',
          semanticScholarId: body.semanticScholarId,
          externalUrl: body.externalUrl || '',
          citationCount: body.citationCount ?? 0,
          referenceCount: body.referenceCount ?? 0,
        });
      } else {
        const fetched = await getPaperBySemanticScholarId(body.semanticScholarId);
        if (!fetched) {
          throw ApiError.notFound("Couldn't find that paper on Semantic Scholar anymore.");
        }
        paper = await Paper.create(fetched);
      }
    }
  } else {
    if (!body.title) {
      throw ApiError.badRequest('A title is required to save a paper manually.');
    }
    if (body.doi) {
      paper = await Paper.findOne({ doi: body.doi });
    }
    if (!paper) {
      paper = await Paper.create({
        title: body.title,
        authors: body.authors || [],
        abstract: body.abstract || '',
        year: body.year ?? null,
        venue: body.venue || '',
        doi: body.doi || '',
        arxivId: body.arxivId || '',
        externalUrl: body.externalUrl || '',
        citationCount: body.citationCount ?? 0,
        referenceCount: body.referenceCount ?? 0,
      });
    }
  }

  let userPaper = await UserPaper.findOne({ user: req.user._id, paper: paper._id });
  if (userPaper) {
    throw ApiError.conflict('You already saved this paper.');
  }

  userPaper = await UserPaper.create({
    user: req.user._id,
    paper: paper._id,
    tags: body.tags || [],
  });

  res.status(201).json({ paper: serializePaper(paper, userPaper) });
});

export const getPaperDetail = asyncHandler(async (req, res) => {
  const paper = await Paper.findById(req.params.id);
  if (!paper) throw ApiError.notFound("This paper doesn't exist.");

  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: paper._id });
  res.json({ paper: serializePaper(paper, userPaper) });
});

export const updateUserPaper = asyncHandler(async (req, res) => {
  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.params.id });
  if (!userPaper) {
    throw ApiError.notFound("You haven't saved this paper, so there's nothing to update.");
  }

  if (req.body.tags !== undefined) {
    userPaper.tags = req.body.tags;
  }
  if (req.body.addNote) {
    userPaper.notes.push({ content: req.body.addNote });
  }
  await userPaper.save();

  const paper = await Paper.findById(req.params.id);
  res.json({ paper: serializePaper(paper, userPaper) });
});

export const deleteUserPaper = asyncHandler(async (req, res) => {
  const userPaper = await UserPaper.findOne({ user: req.user._id, paper: req.params.id });
  if (!userPaper) {
    throw ApiError.notFound("You haven't saved this paper.");
  }

  if (userPaper.pdfPublicId) {
    await deletePdf(userPaper.pdfPublicId).catch(() => {});
  }

  await userPaper.deleteOne();
  res.json({ message: 'Removed from your library.' });
});
