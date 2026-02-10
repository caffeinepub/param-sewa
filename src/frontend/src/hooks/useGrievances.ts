import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Grievance, GrievanceSubmission, CampaignId } from '../backend';

export function useSubmitGrievance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (submission: GrievanceSubmission) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitGrievance(submission);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances', variables.campaignId.toString()] });
    },
  });
}

export function useListCampaignGrievances(campaignId: CampaignId) {
  const { actor, isFetching } = useActor();

  return useQuery<Grievance[]>({
    queryKey: ['grievances', campaignId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listCampaignGrievances(campaignId);
    },
    enabled: !!actor && !isFetching,
    retry: (failureCount, error) => {
      // Don't retry on authorization errors
      if (error instanceof Error && error.message.toLowerCase().includes('unauthorized')) {
        return false;
      }
      return failureCount < 3;
    },
  });
}
