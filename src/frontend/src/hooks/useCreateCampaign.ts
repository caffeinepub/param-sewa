import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { CampaignRequest, Campaign } from '../backend';

export function useCreateCampaign() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<Campaign, Error, CampaignRequest>({
    mutationFn: async (request: CampaignRequest) => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.createCampaign(request);
      } catch (error: any) {
        const errorMessage = error?.message || String(error);
        if (errorMessage.toLowerCase().includes('verified') || errorMessage.toLowerCase().includes('verification')) {
          throw new Error('Only verified users can create campaigns. Please complete verification first.');
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}
