import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { DonationRequest } from '../backend';

export function useDonate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, DonationRequest>({
    mutationFn: async (request: DonationRequest) => {
      if (!actor) throw new Error('Actor not available');
      if (request.amount <= 0) throw new Error('Amount must be greater than 0');
      try {
        return await actor.donate(request);
      } catch (error: any) {
        const errorMessage = error?.message || String(error);
        if (errorMessage.toLowerCase().includes('verified') || errorMessage.toLowerCase().includes('verification')) {
          throw new Error('Only verified users can donate. Please complete verification first.');
        }
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['campaign', variables.campaignId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['donations', variables.campaignId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}
