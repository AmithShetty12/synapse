import { useQuery } from '@tanstack/react-query';
import { graphApi } from '../api/graph';

export function useGraph(paperId, depth = 1) {
  return useQuery({
    queryKey: ['graph', paperId, depth],
    queryFn: () => graphApi.get(paperId, depth),
    enabled: Boolean(paperId),
  });
}

export function useCollectionGraph(collectionId) {
  return useQuery({
    queryKey: ['graph', 'collection', collectionId],
    queryFn: () => graphApi.getForCollection(collectionId),
    enabled: Boolean(collectionId),
  });
}
