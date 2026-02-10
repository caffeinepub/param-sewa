import React, { useState } from 'react';
import { useSubmitGrievance } from '../../hooks/useGrievances';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Loader2, AlertCircle, MessageSquare } from 'lucide-react';
import type { CampaignId } from '../../backend';

interface GrievanceFormProps {
  campaignId: CampaignId;
}

export default function GrievanceForm({ campaignId }: GrievanceFormProps) {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const { mutate: submitGrievance, isPending } = useSubmitGrievance();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please sign in to submit a grievance');
      return;
    }

    if (!subject.trim()) {
      toast.error('Please enter a subject');
      return;
    }

    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    submitGrievance(
      {
        campaignId,
        subject: subject.trim(),
        message: message.trim(),
      },
      {
        onSuccess: () => {
          toast.success('Grievance submitted successfully', {
            description: 'The campaign owner will be notified of your concern.',
          });
          setSubject('');
          setMessage('');
        },
        onError: (error) => {
          const errorMessage = error.message.toLowerCase();
          if (errorMessage.includes('unauthorized') || errorMessage.includes('logged in')) {
            toast.error('Authentication required', {
              description: 'You must be signed in to submit grievances.',
            });
          } else {
            toast.error('Failed to submit grievance', {
              description: error.message,
            });
          }
        },
      }
    );
  };

  if (!isAuthenticated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Report a Concern
          </CardTitle>
          <CardDescription>Contact the organization about this campaign</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Please sign in to submit a grievance or concern.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Report a Concern
        </CardTitle>
        <CardDescription>
          Have a question or concern about this campaign? Submit it here and the organization will be notified.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief description of your concern"
              maxLength={200}
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Provide details about your concern or question..."
              rows={5}
              maxLength={1000}
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">{message.length}/1000 characters</p>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Concern'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
