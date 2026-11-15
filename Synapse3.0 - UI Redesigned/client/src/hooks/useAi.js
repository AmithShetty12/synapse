import { useMutation, useQueryClient } from '@tanstack/react-query';
import { aiApi } from '../api/ai';

export function useSummarizePaper(paperId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (refresh) => aiApi.summarize(paperId, refresh),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers', paperId] });
    },
  });
}

export function useExplainConnection() {
  return useMutation({
    mutationFn: ({ citingPaperId, citedPaperId }) => aiApi.explainConnection(citingPaperId, citedPaperId),
  });
}

export function useComparePapers() {
  return useMutation({ mutationFn: (paperIds) => aiApi.compare(paperIds) });
}

export function useClusterLabel() {
  return useMutation({ mutationFn: (paperIds) => aiApi.clusterLabel(paperIds) });
}

export function useSuggestTags() {
  return useMutation({ mutationFn: (paperId) => aiApi.suggestTags(paperId) });
}
