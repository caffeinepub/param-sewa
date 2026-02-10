import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useListMyCampaigns } from '../hooks/useCampaigns';
import CampaignCard from '../components/campaigns/CampaignCard';
import GrievancesDialog from '../components/grievances/GrievancesDialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, Plus } from 'lucide-react';

export default function MyCampaignsPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: campaigns, isLoading, error } = useListMyCampaigns();

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">My Campaigns</h1>
            <p className="text-muted-foreground">View and manage your fundraising campaigns</p>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>You need to be signed in to view your campaigns.</AlertDescription>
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Campaigns</h1>
            <p className="text-muted-foreground mt-1">Manage your fundraising campaigns</p>
          </div>
          <Button onClick={() => navigate({ to: '/start-fundraiser' })} className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Campaign
          </Button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Failed to load your campaigns. Please try again later.</AlertDescription>
          </Alert>
        )}

        {!isLoading && !error && campaigns && campaigns.length === 0 && (
          <div className="text-center py-20 space-y-4">
            <p className="text-muted-foreground">You haven't created any campaigns yet.</p>
            <Button onClick={() => navigate({ to: '/start-fundraiser' })} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Your First Campaign
            </Button>
          </div>
        )}

        {!isLoading && !error && campaigns && campaigns.length > 0 && (
          <div className="space-y-6">
            {campaigns.map((campaign) => (
              <Card key={campaign.id.toString()}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-xl">{campaign.title}</CardTitle>
                    <GrievancesDialog campaignId={campaign.id} campaignTitle={campaign.title} />
                  </div>
                </CardHeader>
                <CardContent>
                  <CampaignCard campaign={campaign} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
