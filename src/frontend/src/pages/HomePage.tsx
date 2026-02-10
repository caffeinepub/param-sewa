import React, { useState, useMemo } from 'react';
import { useListAllCampaigns } from '../hooks/useCampaigns';
import CampaignCard from '../components/campaigns/CampaignCard';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function HomePage() {
  const { data: campaigns, isLoading, error } = useListAllCampaigns();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCampaigns = useMemo(() => {
    if (!campaigns) return [];
    if (!searchQuery.trim()) return campaigns;

    const query = searchQuery.toLowerCase();
    return campaigns.filter(
      (campaign) =>
        campaign.title.toLowerCase().includes(query) || campaign.description.toLowerCase().includes(query)
    );
  }, [campaigns, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Make a Difference
                <span className="block text-primary mt-2">Together</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Join our community of changemakers. Support meaningful causes and help create positive impact in
                communities around the world.
              </p>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/hero-social-help.dim_1600x600.png"
                alt="Community helping hands"
                className="w-full h-auto rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Campaigns Section */}
      <section className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold">Active Campaigns</h2>
              <p className="text-muted-foreground mt-1">Discover causes that need your support</p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>Failed to load campaigns. Please try again later.</AlertDescription>
            </Alert>
          )}

          {!isLoading && !error && filteredCampaigns.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground">
                {searchQuery ? 'No campaigns found matching your search.' : 'No campaigns available yet.'}
              </p>
            </div>
          )}

          {!isLoading && !error && filteredCampaigns.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard key={campaign.id.toString()} campaign={campaign} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
