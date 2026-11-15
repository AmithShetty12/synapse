import { api } from '../lib/axios';

export const aiApi = {
  summarize: (paperId, refresh = false) =>
    api.post(`/ai/summarize/${paperId}`, null, { params: refresh ? { refresh: 'true' } : {} }).then((r) => r.data),
  explainConnection: (citingPaperId, citedPaperId) =>
    api.post('/ai/explain-connection', { citingPaperId, citedPaperId }).then((r) => r.data),
  compare: (paperIds) => api.post('/ai/compare', { paperIds }).then((r) => r.data),
  clusterLabel: (paperIds) => api.post('/ai/cluster-label', { paperIds }).then((r) => r.data),
  suggestTags: (paperId) => api.post(`/ai/suggest-tags/${paperId}`).then((r) => r.data),
};
