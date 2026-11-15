import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { papersApi } from '../api/papers';

export function usePapers(filters) {
  return useQuery({
    queryKey: ['papers', filters],
    queryFn: () => papersApi.list(filters),
    placeholderData: (prev) => prev,
  });
}

export function usePaper(id) {
  return useQuery({
    queryKey: ['papers', id],
    queryFn: () => papersApi.get(id),
    enabled: Boolean(id),
  });
}

export function useLookupPaper() {
  return useMutation({ mutationFn: papersApi.lookup });
}

export function useSavePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: papersApi.save,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers'] });
    },
  });
}

export function useUpdatePaper(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => papersApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers'] });
    },
  });
}

export function useDeletePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: papersApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers'] });
    },
  });
}

export function useExpandPaper() {
  return useMutation({ mutationFn: papersApi.expand });
}

export function useUploadPdf(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file) => papersApi.uploadPdf(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers', id] });
    },
  });
}

export function useRemovePdf(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => papersApi.removePdf(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers', id] });
    },
  });
}
