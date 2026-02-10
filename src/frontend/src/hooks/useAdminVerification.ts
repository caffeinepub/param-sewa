import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@dfinity/principal';
import type { VerificationStatus, VerificationData } from '../backend';

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.isCallerAdmin();
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          return false;
        }
        throw error;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
}

export function useGetUserVerificationStatus(userPrincipal: string | null) {
  const { actor } = useActor();

  return useQuery<VerificationStatus>({
    queryKey: ['adminVerificationStatus', userPrincipal],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!userPrincipal) throw new Error('User principal is required');
      try {
        const principal = Principal.fromText(userPrincipal);
        return await actor.getVerificationStatus(principal);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view verification status');
        }
        throw error;
      }
    },
    enabled: !!actor && !!userPrincipal,
    retry: false,
  });
}

export function useGetUserVerificationData(userPrincipal: string | null) {
  const { actor } = useActor();

  return useQuery<VerificationData | null>({
    queryKey: ['adminVerificationData', userPrincipal],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!userPrincipal) throw new Error('User principal is required');
      try {
        const principal = Principal.fromText(userPrincipal);
        return await actor.getVerificationData(principal);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view verification data');
        }
        throw error;
      }
    },
    enabled: !!actor && !!userPrincipal,
    retry: false,
  });
}

export function useApproveVerification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { userPrincipal: string; notes: string | null }>({
    mutationFn: async ({ userPrincipal, notes }) => {
      if (!actor) throw new Error('Actor not available');
      try {
        const principal = Principal.fromText(userPrincipal);
        return await actor.approveVerification(principal, notes);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to approve verifications');
        }
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminVerificationStatus', variables.userPrincipal] });
      queryClient.invalidateQueries({ queryKey: ['adminVerificationData', variables.userPrincipal] });
      queryClient.invalidateQueries({ queryKey: ['allUserInfo'] });
    },
  });
}

export function useRejectVerification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { userPrincipal: string; notes: string | null }>({
    mutationFn: async ({ userPrincipal, notes }) => {
      if (!actor) throw new Error('Actor not available');
      try {
        const principal = Principal.fromText(userPrincipal);
        return await actor.rejectVerification(principal, notes);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to reject verifications');
        }
        throw error;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['adminVerificationStatus', variables.userPrincipal] });
      queryClient.invalidateQueries({ queryKey: ['adminVerificationData', variables.userPrincipal] });
      queryClient.invalidateQueries({ queryKey: ['allUserInfo'] });
    },
  });
}
