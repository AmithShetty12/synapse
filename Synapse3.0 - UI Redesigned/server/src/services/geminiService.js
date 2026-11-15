import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

let client = null;
function getClient() {
  if (!isGeminiConfigured()) {
    throw ApiError.serviceUnavailable(
      "AI analysis isn't configured yet — add GEMINI_API_KEY to server/.env and restart the server."
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
}

// Free-tier Gemini limits are tight and change often. A simple client-side
// spacing guard keeps us from ever hammering the API in a tight loop, on top
// of the frontend's own "don't spam the button" disabling.
const MIN_GAP_MS = 4000;
let lastCallAt = 0;
async function throttle() {
  const wait = lastCallAt + MIN_GAP_MS - Date.now();
  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  lastCallAt = Date.now();
}

function isRateLimitError(err) {
  const status = err?.status ?? err?.code ?? err?.error?.code;
  const message = String(err?.message || err?.error?.message || '').toLowerCase();
  return status === 429 || message.includes('429') || message.includes('resource_exhausted') || message.includes('rate limit');
}

async function callGemini({ contents, config }) {
  const ai = getClient();
  await throttle();
  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents,
      config,
    });
    return response.text;
  } catch (err) {
    if (isRateLimitError(err)) {
      throw ApiError.tooManyRequests(
        "Gemini's free-tier rate limit was reached. Wait about a minute and try again."
      );
    }
    if (String(err?.message || '').match(/404|not found/i)) {
      throw ApiError.serviceUnavailable(
        `The configured Gemini model ("${env.geminiModel}") isn't available. Check https://ai.google.dev for the current free-tier model list and update GEMINI_MODEL in server/.env.`
      );
    }
    // eslint-disable-next-line no-console
    console.error('[gemini] request failed', err);
    throw ApiError.internal("AI analysis failed unexpectedly. Please try again in a moment.");
  }
}

function buildContents(promptText, pdfBuffer) {
  const parts = [{ text: promptText }];
  if (pdfBuffer) {
    parts.push({ inlineData: { mimeType: 'application/pdf', data: pdfBuffer.toString('base64') } });
  }
  return [{ role: 'user', parts }];
}

function parseJSONSafely(text, fallback) {
  if (!text) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

async function generateStructured(promptText, responseSchema, fallback, pdfBuffer) {
  const text = await callGemini({
    contents: buildContents(promptText, pdfBuffer),
    config: { responseMimeType: 'application/json', responseSchema },
  });
  return parseJSONSafely(text, fallback);
}

function paperContext(paper) {
  return `Title: ${paper.title}\nAuthors: ${(paper.authors || []).join(', ') || 'Unknown'}\nYear: ${
    paper.year ?? 'Unknown'
  }\nVenue: ${paper.venue || 'Unknown'}\nAbstract: ${paper.abstract || 'No abstract available.'}`;
}

export async function summarizePaper(paper, pdfBuffer) {
  const usingPdf = Boolean(pdfBuffer);
  const prompt = `You are a research assistant helping a scholar quickly understand a paper. ${
    usingPdf
      ? "The full PDF of the paper is attached — base your analysis on its actual content, not just the metadata below."
      : 'Only the abstract is available (no full PDF was uploaded), so base your analysis on that.'
  }

${paperContext(paper)}

Return strict JSON only, matching this shape:
{"summary": "a clear 3-5 sentence plain-language summary of what the paper does and why it matters", "keyContributions": ["short bullet point of a key contribution", "..."]}
Return 3 to 5 key contributions.`;

  const fallback = { summary: '', keyContributions: [] };
  const result = await generateStructured(
    prompt,
    {
      type: 'object',
      properties: {
        summary: { type: 'string' },
        keyContributions: { type: 'array', items: { type: 'string' } },
      },
      required: ['summary', 'keyContributions'],
    },
    fallback,
    pdfBuffer
  );

  return {
    summary: result.summary || '',
    keyContributions: Array.isArray(result.keyContributions) ? result.keyContributions : [],
    usedPdf: usingPdf,
  };
}

export async function explainConnection(citingPaper, citedPaper) {
  const prompt = `A researcher is exploring a citation graph and clicked on an edge between two papers. Paper A cites Paper B. Explain in 2-4 sentences, in plain language, why Paper A likely cites Paper B and how the two are intellectually connected. Be specific, not generic.

Paper A (citing):
${paperContext(citingPaper)}

Paper B (cited):
${paperContext(citedPaper)}

Respond with plain text only, no markdown, no JSON.`;

  const text = await callGemini({ contents: buildContents(prompt) });
  return text?.trim() || "Gemini didn't return an explanation. Please try again.";
}

export async function comparePapers(papers) {
  const prompt = `Compare the following ${papers.length} research papers for a scholar deciding what to read and in what order.

${papers.map((p, i) => `Paper ${i + 1}${p.usedPdf ? ' (full PDF provided)' : ''}:\n${paperContext(p)}`).join('\n\n')}

Return strict JSON only, matching this shape:
{"commonGround": "1-3 sentences on what these papers share", "keyDifferences": ["a specific difference between the papers", "..."], "suggestedReadingOrder": ["Paper title in the order it's suggested be read, with a short reason", "..."]}`;

  const pdfBuffer = papers.find((p) => p.pdfBuffer)?.pdfBuffer;
  const fallback = { commonGround: '', keyDifferences: [], suggestedReadingOrder: [] };
  return generateStructured(
    prompt,
    {
      type: 'object',
      properties: {
        commonGround: { type: 'string' },
        keyDifferences: { type: 'array', items: { type: 'string' } },
        suggestedReadingOrder: { type: 'array', items: { type: 'string' } },
      },
      required: ['commonGround', 'keyDifferences', 'suggestedReadingOrder'],
    },
    fallback,
    pdfBuffer
  );
}

export async function clusterLabel(papers) {
  const prompt = `A researcher is looking at a cluster of ${papers.length} papers in a citation graph and wants a quick label for the group. Titles and abstracts:

${papers.map((p, i) => `${i + 1}. ${p.title} — ${p.abstract || 'no abstract'}`).join('\n')}

Return strict JSON only, matching this shape:
{"label": "a short 2-5 word cluster label", "description": "1-2 sentences describing the theme connecting these papers"}`;

  const fallback = { label: 'Untitled cluster', description: '' };
  return generateStructured(
    prompt,
    {
      type: 'object',
      properties: { label: { type: 'string' }, description: { type: 'string' } },
      required: ['label', 'description'],
    },
    fallback
  );
}

export async function suggestTags(paper) {
  const prompt = `Suggest concise topical tags for organizing this paper in a personal research library.

${paperContext(paper)}

Return strict JSON only, matching this shape:
{"tags": ["short-tag", "another-tag"]}
Return 3 to 6 tags. Use lowercase, hyphenated where multi-word (e.g. "graph-neural-networks").`;

  const fallback = { tags: [] };
  const result = await generateStructured(
    prompt,
    {
      type: 'object',
      properties: { tags: { type: 'array', items: { type: 'string' } } },
      required: ['tags'],
    },
    fallback
  );
  return Array.isArray(result.tags) ? result.tags : [];
}

export { isGeminiConfigured };
