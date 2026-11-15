import { z } from 'zod';
import { Paper } from '../models/Paper.js';
import { UserPaper } from '../models/UserPaper.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { fetchPdfBuffer } from '../services/cloudinaryService.js';
import {
  clusterLabel,
  comparePapers,
  explainConnection,
  suggestTags,
  summarizePaper,
} from '../services/geminiService.js';

export const explainConnectionSchema = z.object({
  citingPaperId: z.string().min(1),
  citedPaperId: z.string().min(1),
});

export const comparePapersSchema = z.object({
  paperIds: z.array(z.string().min(1)).min(2, 'Pick at least 2 papers to compare.').max(5, 'Compare at most 5 papers at a time.'),
});

export const clusterLabelSchema = z.object({
  paperIds: z.array(z.string().min(1)).min(1, 'Select at least one paper.'),
});

async function loadUsersPdfBuffer(userId, paperId) {
  const userPaper = await UserPaper.findOne({ user: userId, paper: paperId });
  if (!userPaper?.pdfUrl) return null;
  try {
    return await fetchPdfBuffer(userPaper.pdfUrl);
  } catch {
    return null;
  }
}

export const summarize = asyncHandler(async (req, res) => {
  const paper = await Paper.findById(req.params.paperId);
  if (!paper) throw ApiError.notFound("This paper doesn't exist.");

  const forceRefresh = req.query.refresh === 'true';
  if (!forceRefresh && paper.aiSummary) {
    return res.json({
      summary: paper.aiSummary,
      keyContributions: paper.aiKeyContributions,
      generatedAt: paper.aiSummaryGeneratedAt,
      cached: true,
    });
  }

  const pdfBuffer = await loadUsersPdfBuffer(req.user._id, paper._id);
  const { summary, keyContributions, usedPdf } = await summarizePaper(paper, pdfBuffer);

  paper.aiSummary = summary;
  paper.aiKeyContributions = keyContributions;
  paper.aiSummaryGeneratedAt = new Date();
  await paper.save();

  res.json({
    summary,
    keyContributions,
    generatedAt: paper.aiSummaryGeneratedAt,
    cached: false,
    usedPdf,
  });
});

export const explainConnectionHandler = asyncHandler(async (req, res) => {
  const { citingPaperId, citedPaperId } = req.body;
  const [citing, cited] = await Promise.all([Paper.findById(citingPaperId), Paper.findById(citedPaperId)]);
  if (!citing || !cited) throw ApiError.notFound('One of these papers could not be found.');

  const explanation = await explainConnection(citing, cited);
  res.json({ explanation });
});

export const compare = asyncHandler(async (req, res) => {
  const { paperIds } = req.body;
  const papers = await Paper.find({ _id: { $in: paperIds } });
  if (papers.length !== paperIds.length) {
    throw ApiError.notFound('One or more selected papers could not be found.');
  }

  const withPdfs = await Promise.all(
    papers.map(async (paper) => ({
      title: paper.title,
      authors: paper.authors,
      abstract: paper.abstract,
      year: paper.year,
      venue: paper.venue,
      pdfBuffer: await loadUsersPdfBuffer(req.user._id, paper._id),
      usedPdf: false,
    }))
  );
  withPdfs.forEach((p) => {
    p.usedPdf = Boolean(p.pdfBuffer);
  });

  const result = await comparePapers(withPdfs);
  res.json(result);
});

export const clusterLabelHandler = asyncHandler(async (req, res) => {
  const { paperIds } = req.body;
  const papers = await Paper.find({ _id: { $in: paperIds } });
  if (papers.length === 0) throw ApiError.notFound('No matching papers were found.');

  const result = await clusterLabel(papers);
  res.json(result);
});

export const suggestTagsHandler = asyncHandler(async (req, res) => {
  const paper = await Paper.findById(req.params.paperId);
  if (!paper) throw ApiError.notFound("This paper doesn't exist.");

  const tags = await suggestTags(paper);
  res.json({ tags });
});
