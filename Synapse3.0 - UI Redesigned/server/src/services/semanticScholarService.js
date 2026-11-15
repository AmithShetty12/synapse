import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const BASE_URL = 'https://api.semanticscholar.org/graph/v1';

const PAPER_FIELDS = [
  'title',
  'authors',
  'abstract',
  'year',
  'venue',
  'externalIds',
  'citationCount',
  'referenceCount',
  'openAccessPdf',
].join(',');

const RELATION_FIELDS = ['title', 'authors', 'abstract', 'year', 'venue', 'externalIds', 'citationCount', 'referenceCount'].join(
  ','
);

function headers() {
  const h = { Accept: 'application/json' };
  if (env.semanticScholarApiKey) {
    h['x-api-key'] = env.semanticScholarApiKey;
  }
  return h;
}

async function request(path) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { headers: headers() });
  } catch (err) {
    throw ApiError.serviceUnavailable(
      "Couldn't reach Semantic Scholar right now. Check your connection and try again."
    );
  }

  if (response.status === 404) {
    return null;
  }
  if (response.status === 429) {
    throw ApiError.tooManyRequests(
      'Semantic Scholar rate limit reached. Wait a moment and try again — adding SEMANTIC_SCHOLAR_API_KEY to server/.env raises this limit.'
    );
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw ApiError.serviceUnavailable(
      `Semantic Scholar returned an unexpected error (${response.status}). Please try again shortly.`
    );
  }

  return response.json();
}

/**
 * Turns a user-supplied identifier into the path segment Semantic Scholar
 * expects: a DOI, an arXiv id, a raw Semantic Scholar paper id, or (as a
 * fallback) treated as free-text for /paper/search.
 */
export function classifyIdentifier(raw) {
  const value = raw.trim();

  const doiMatch = value.match(/^(?:doi:)?(10\.\d{4,9}\/\S+)$/i);
  if (doiMatch) return { type: 'doi', id: `DOI:${doiMatch[1]}` };

  const arxivMatch = value.match(/^(?:arxiv:)?(\d{4}\.\d{4,5})(v\d+)?$/i);
  if (arxivMatch) return { type: 'arxiv', id: `arXiv:${arxivMatch[1]}` };

  const s2Match = value.match(/^[a-f0-9]{40}$/i);
  if (s2Match) return { type: 's2', id: value };

  return { type: 'text', id: value };
}

export async function lookupPaper(identifier) {
  const classified = classifyIdentifier(identifier);

  if (classified.type === 'text') {
    const data = await request(
      `/paper/search?query=${encodeURIComponent(classified.id)}&fields=${PAPER_FIELDS}&limit=1`
    );
    const first = data?.data?.[0];
    if (!first) return null;
    return normalizePaper(first);
  }

  const data = await request(`/paper/${encodeURIComponent(classified.id)}?fields=${PAPER_FIELDS}`);
  if (!data) return null;
  return normalizePaper(data);
}

export async function getPaperBySemanticScholarId(semanticScholarId) {
  const data = await request(`/paper/${encodeURIComponent(semanticScholarId)}?fields=${PAPER_FIELDS}`);
  if (!data) return null;
  return normalizePaper(data);
}

export async function getReferences(semanticScholarId, limit = 50) {
  const data = await request(
    `/paper/${encodeURIComponent(semanticScholarId)}/references?fields=${RELATION_FIELDS}&limit=${limit}`
  );
  if (!data) return [];
  return (data.data || []).map((entry) => entry.citedPaper).filter(Boolean).map(normalizePaper);
}

export async function getCitations(semanticScholarId, limit = 50) {
  const data = await request(
    `/paper/${encodeURIComponent(semanticScholarId)}/citations?fields=${RELATION_FIELDS}&limit=${limit}`
  );
  if (!data) return [];
  return (data.data || []).map((entry) => entry.citingPaper).filter(Boolean).map(normalizePaper);
}

function normalizePaper(raw) {
  return {
    title: raw.title || 'Untitled',
    authors: (raw.authors || []).map((a) => a.name).filter(Boolean),
    abstract: raw.abstract || '',
    year: raw.year ?? null,
    venue: raw.venue || '',
    doi: raw.externalIds?.DOI || '',
    arxivId: raw.externalIds?.ArXiv || '',
    semanticScholarId: raw.paperId || null,
    externalUrl:
      raw.openAccessPdf?.url ||
      (raw.externalIds?.DOI ? `https://doi.org/${raw.externalIds.DOI}` : '') ||
      (raw.paperId ? `https://www.semanticscholar.org/paper/${raw.paperId}` : ''),
    citationCount: raw.citationCount ?? 0,
    referenceCount: raw.referenceCount ?? 0,
  };
}
