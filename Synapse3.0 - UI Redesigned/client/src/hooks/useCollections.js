import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { collectionsApi } from '../api/collections';

export function useCollections() {
  return useQuery({ queryKey: ['collections'], queryFn: collectionsApi.list });
}

export function useCollection(id) {
  return useQuery({
    queryKey: ['collections', id],
    queryFn: () => collectionsApi.get(id),
    enabled: Boolean(id),
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: collectionsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['collections'] }),
  });
}

export function useUpdateCollection(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => collectionsApi.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['collections'] }),
  });
}

export function useDeleteCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: collectionsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['collections'] }),
  });
}

export function useAddPaperToCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, paperId }) => collectionsApi.addPaper(collectionId, paperId),
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['papers'] });
      queryClient.invalidateQueries({ queryKey: ['graph', 'collection', collectionId] });
    },
  });
}

export function useRemovePaperFromCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ collectionId, paperId }) => collectionsApi.removePaper(collectionId, paperId),
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      queryClient.invalidateQueries({ queryKey: ['papers'] });
      queryClient.invalidateQueries({ queryKey: ['graph', 'collection', collectionId] });
    },
  });
}
