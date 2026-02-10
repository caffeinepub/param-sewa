import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { Campaign } from '../../backend';
import { Target, TrendingUp } from 'lucide-react';

interface CampaignCardProps {
  campaign: Campaign;
}

export default function CampaignCard({ campaign }: CampaignCardProps) {
  const navigate = useNavigate();
  const progress = campaign.goalAmount > 0 ? (Number(campaign.totalDonations) / Number(campaign.goalAmount)) * 100 : 0;

  const handleClick = () => {
    navigate({ to: '/campaign/$campaignId', params: { campaignId: campaign.id.toString() } });
  };

  return (
    <Card
      className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col"
      onClick={handleClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2 mb-2">
          <CardTitle className="text-lg line-clamp-2">{campaign.title}</CardTitle>
          <Badge variant="secondary" className="shrink-0">
            Active
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3">{campaign.description}</p>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-3">
          <Progress value={Math.min(progress, 100)} className="h-2" />
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span className="font-semibold text-foreground">${Number(campaign.totalDonations).toLocaleString()}</span>
              <span>raised</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Target className="h-4 w-4" />
              <span>of ${Number(campaign.goalAmount).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        {progress >= 100 ? (
          <span className="text-green-600 font-medium">🎉 Goal reached!</span>
        ) : (
          <span>{Math.round(progress)}% funded</span>
        )}
      </CardFooter>
    </Card>
  );
}
