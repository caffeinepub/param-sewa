import React from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetCampaign, useListDonations } from '../hooks/useCampaignDetail';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsVerified } from '../hooks/useVerification';
import DonationForm from '../components/donations/DonationForm';
import DonationsList from '../components/donations/DonationsList';
import OrganizationContactSection from '../components/campaigns/OrganizationContactSection';
import GrievanceForm from '../components/grievances/GrievanceForm';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Target, TrendingUp, Calendar, AlertCircle, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CampaignDetailPage() {
  const navigate = useNavigate();
  const { campaignId } = useParams({ from: '/campaign/$campaignId' });
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { isVerified, isPending, isRejected, isUnsubmitted, isLoading: verificationLoading } = useIsVerified();

  const campaignIdBigInt = BigInt(campaignId);
  const { data: campaign, isLoading: campaignLoading, error: campaignError } = useGetCampaign(campaignIdBigInt);
  const { data: donations, isLoading: donationsLoading } = useListDonations(campaignIdBigInt);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  if (campaignLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (campaignError || !campaign) {
    return (
      <div className="container mx-auto px-4 py-20">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Campaign not found or failed to load.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const progress = campaign.goalAmount > 0 ? (Number(campaign.totalDonations) / Number(campaign.goalAmount)) * 100 : 0;

  const renderDonationSection = () => {
    if (!isAuthenticated) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Support This Campaign</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Please sign in to make a donation.</p>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>You need to be signed in to donate to campaigns.</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      );
    }

    if (verificationLoading) {
      return (
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          </CardContent>
        </Card>
      );
    }

    if (!isVerified) {
      return (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Verification Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You need to complete verification before making donations.
            </p>

            {isUnsubmitted && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please submit your verification details to donate.
                </AlertDescription>
              </Alert>
            )}

            {isPending && (
              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  Your verification is under review. You'll be able to donate once approved.
                </AlertDescription>
              </Alert>
            )}

            {isRejected && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Your verification was rejected. Please resubmit with accurate information.
                </AlertDescription>
              </Alert>
            )}

            <Button onClick={() => navigate({ to: '/verification' })} className="w-full gap-2">
              <ShieldCheck className="h-4 w-4" />
              Complete Verification
            </Button>
          </CardContent>
        </Card>
      );
    }

    return <DonationForm campaignId={campaignIdBigInt} />;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Campaign Header */}
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-bold">{campaign.title}</h1>
            <Badge variant="secondary">Active</Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Started {formatDate(campaign.createdAt)}
            </span>
          </div>
        </div>

        {/* Progress Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Progress value={Math.min(progress, 100)} className="h-3" />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-4 w-4" />
                    Raised
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    ${Number(campaign.totalDonations).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    Goal
                  </p>
                  <p className="text-2xl font-bold">${Number(campaign.goalAmount).toLocaleString()}</p>
                </div>
              </div>
              {progress >= 100 && (
                <Alert className="bg-green-50 border-green-200">
                  <AlertDescription className="text-green-800">
                    🎉 This campaign has reached its goal! Additional donations are still welcome.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Campaign Story */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Story</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{campaign.description}</p>
              </CardContent>
            </Card>

            <OrganizationContactSection contact={campaign.organizationContact} />

            <DonationsList donations={donations || []} isLoading={donationsLoading} />
          </div>

          {/* Donation Form and Grievance */}
          <div className="space-y-6">
            {renderDonationSection()}
            <GrievanceForm campaignId={campaignIdBigInt} />
          </div>
        </div>
      </div>
    </div>
  );
}
