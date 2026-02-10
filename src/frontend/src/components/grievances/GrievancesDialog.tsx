import React from 'react';
import { useListCampaignGrievances } from '../../hooks/useGrievances';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Loader2, AlertCircle, MessageSquare, User, Calendar } from 'lucide-react';
import type { CampaignId } from '../../backend';

interface GrievancesDialogProps {
  campaignId: CampaignId;
  campaignTitle: string;
}

export default function GrievancesDialog({ campaignId, campaignTitle }: GrievancesDialogProps) {
  const { data: grievances, isLoading, error } = useListCampaignGrievances(campaignId);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrincipal = (principal: string) => {
    if (principal.length <= 12) return principal;
    return `${principal.slice(0, 6)}...${principal.slice(-6)}`;
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <MessageSquare className="h-4 w-4" />
          View Concerns
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Campaign Concerns</DialogTitle>
          <DialogDescription>{campaignTitle}</DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message.toLowerCase().includes('unauthorized')
                ? 'You are not authorized to view grievances for this campaign.'
                : `Failed to load concerns: ${error.message}`}
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !error && grievances && grievances.length === 0 && (
          <div className="text-center py-12 space-y-2">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No concerns have been submitted for this campaign yet.</p>
          </div>
        )}

        {!isLoading && !error && grievances && grievances.length > 0 && (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {grievances.map((grievance, index) => (
                <div key={grievance.id.toString()}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-semibold text-base">{grievance.subject}</h4>
                      <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(grievance.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{grievance.message}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>From: {formatPrincipal(grievance.submitter.toString())}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
