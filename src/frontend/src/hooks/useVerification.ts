import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { VerificationRequest, VerificationStatus } from '../backend';
import { ExternalBlob } from '../backend';

interface VerificationSubmission {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  address: string;
  aadhaarFile: File;
  panTinFile: File;
}

export function useGetVerificationStatus() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<VerificationStatus>({
    queryKey: ['verificationStatus', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) throw new Error('Actor or identity not available');
      return actor.getVerificationStatus(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSubmitVerification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  return useMutation<void, Error, VerificationSubmission>({
    mutationFn: async (submission: VerificationSubmission) => {
      if (!actor) throw new Error('Actor not available');
      if (!identity) throw new Error('You must be signed in to submit verification');

      // Convert files to bytes
      const aadhaarBytes = new Uint8Array(await submission.aadhaarFile.arrayBuffer());
      const panTinBytes = new Uint8Array(await submission.panTinFile.arrayBuffer());

      // Create ExternalBlob instances
      const aadhaarBlob = ExternalBlob.fromBytes(aadhaarBytes);
      const panTinBlob = ExternalBlob.fromBytes(panTinBytes);

      const request: VerificationRequest = {
        firstName: submission.firstName,
        lastName: submission.lastName,
        dateOfBirth: submission.dateOfBirth,
        address: submission.address,
        aadhaarCardPhoto: aadhaarBlob,
        panOrTinCardPhoto: panTinBlob,
      };

      return actor.submitVerification(request);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verificationStatus'] });
    },
  });
}

export function useIsVerified() {
  const { data: status, isLoading, isFetched } = useGetVerificationStatus();
  
  return {
    isVerified: status === 'approved',
    isPending: status === 'submitted',
    isRejected: status === 'rejected',
    isUnsubmitted: status === 'pendingSubmission',
    canSubmit: status === 'pendingSubmission' || status === 'rejected',
    status,
    isLoading,
    isFetched,
  };
}
