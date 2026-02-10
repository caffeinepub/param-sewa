import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Campaign } from '../backend';

export function useListAllCampaigns() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Campaign[]>({
    queryKey: ['campaigns', 'all'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllCampaigns();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useListMyCampaigns() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Campaign[]>({
    queryKey: ['campaigns', 'my'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyCampaigns();
    },
    enabled: !!actor && !actorFetching,
  });
}
