import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@dfinity/principal';
import type { UserInfo, UserProfile } from '../backend';

export function useGetAllUserInfo() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserInfo[]>({
    queryKey: ['allUserInfo'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getAllUserInfo();
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view user information');
        }
        throw error;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useGetUserProfile(userPrincipal: string | null) {
  const { actor } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', userPrincipal],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!userPrincipal) throw new Error('User principal is required');
      try {
        const principal = Principal.fromText(userPrincipal);
        return await actor.getUserProfile(principal);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view this user profile');
        }
        throw error;
      }
    },
    enabled: !!actor && !!userPrincipal,
    retry: false,
  });
}
