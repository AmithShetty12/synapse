import { api } from '../lib/axios';

export const graphApi = {
  get: (paperId, depth = 1) => api.get(`/graph/${paperId}`, { params: { depth } }).then((r) => r.data),
  getForCollection: (collectionId) => api.get(`/graph/collection/${collectionId}`).then((r) => r.data),
};
