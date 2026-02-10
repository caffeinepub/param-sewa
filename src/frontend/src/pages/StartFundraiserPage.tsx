import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsVerified } from '../hooks/useVerification';
import CreateCampaignForm from '../components/campaigns/CreateCampaignForm';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function StartFundraiserPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { isVerified, isPending, isRejected, isUnsubmitted, isLoading: verificationLoading } = useIsVerified();

  const handleSuccess = (campaignId: bigint) => {
    navigate({ to: '/campaign/$campaignId', params: { campaignId: campaignId.toString() } });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">Start a Fundraiser</h1>
            <p className="text-muted-foreground">Create a campaign to raise funds for your cause</p>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>You need to be signed in to create a fundraising campaign.</AlertDescription>
          </Alert>
          <div className="flex justify-center">
            <Button onClick={login} disabled={loginStatus === 'logging-in'}>
              {loginStatus === 'logging-in' ? 'Signing in...' : 'Sign In to Continue'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (verificationLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <ShieldCheck className="h-16 w-16 mx-auto text-primary" />
            <h1 className="text-3xl font-bold">Verification Required</h1>
            <p className="text-muted-foreground">
              You need to complete verification before creating a fundraising campaign
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Why Verification?</CardTitle>
              <CardDescription>
                To comply with donation regulations and ensure platform integrity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                In accordance with Indian government policies for donations, all users must verify their identity
                before creating campaigns or making donations. This helps ensure transparency and compliance with
                regulatory requirements.
              </p>

              {isUnsubmitted && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You haven't submitted your verification details yet. Please complete the verification process
                    to start fundraising.
                  </AlertDescription>
                </Alert>
              )}

              {isPending && (
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    Your verification is under review. You'll be able to create campaigns once approved.
                  </AlertDescription>
                </Alert>
              )}

              {isRejected && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Your verification was rejected. Please review your information and resubmit.
                  </AlertDescription>
                </Alert>
              )}

              <Button onClick={() => navigate({ to: '/verification' })} className="w-full gap-2">
                <ShieldCheck className="h-4 w-4" />
                Go to Verification
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Start a Fundraiser</h1>
          <p className="text-muted-foreground">Share your story and start making a difference today</p>
        </div>
        <CreateCampaignForm onSuccess={handleSuccess} />
      </div>
    </div>
  );
}
