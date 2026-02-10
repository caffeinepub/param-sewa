import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Campaign, Donation, CampaignId } from '../backend';

export function useGetCampaign(campaignId: CampaignId) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Campaign | null>({
    queryKey: ['campaign', campaignId.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCampaign(campaignId);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useListDonations(campaignId: CampaignId) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Donation[]>({
    queryKey: ['donations', campaignId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listDonations(campaignId);
    },
    enabled: !!actor && !actorFetching,
  });
}
