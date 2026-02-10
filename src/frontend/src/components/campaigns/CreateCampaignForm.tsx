import React, { useState } from 'react';
import { useCreateCampaign } from '../../hooks/useCreateCampaign';
import { useIsVerified } from '../../hooks/useVerification';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Loader2, Info } from 'lucide-react';
import type { CampaignContact } from '../../backend';

interface CreateCampaignFormProps {
  onSuccess: (campaignId: bigint) => void;
}

export default function CreateCampaignForm({ onSuccess }: CreateCampaignFormProps) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goalAmount, setGoalAmount] = useState('');

  // Organization contact fields
  const [organizationName, setOrganizationName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [postalAddress, setPostalAddress] = useState('');

  const { mutate: createCampaign, isPending } = useCreateCampaign();
  const { isVerified } = useIsVerified();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isVerified) {
      toast.error('Verification required', {
        description: 'You must complete verification before creating a campaign.',
        action: {
          label: 'Verify Now',
          onClick: () => navigate({ to: '/verification' }),
        },
      });
      return;
    }

    if (!title.trim()) {
      toast.error('Please enter a campaign title');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter a campaign description');
      return;
    }
    if (!goalAmount || Number(goalAmount) <= 0) {
      toast.error('Please enter a valid goal amount');
      return;
    }

    // Validate organization contact
    if (!organizationName.trim()) {
      toast.error('Please enter your organization name');
      return;
    }

    const emailTrimmed = email.trim();
    const phoneTrimmed = phone.trim();

    if (!emailTrimmed && !phoneTrimmed) {
      toast.error('Please provide at least one contact method (email or phone)');
      return;
    }

    // Build organization contact object
    const organizationContact: CampaignContact = {
      organizationName: organizationName.trim(),
      contactPerson: contactPerson.trim() || undefined,
      email: emailTrimmed || undefined,
      phone: phoneTrimmed || undefined,
      website: website.trim() || undefined,
      postalAddress: postalAddress.trim() || undefined,
    };

    createCampaign(
      {
        title: title.trim(),
        description: description.trim(),
        goalAmount: BigInt(Math.floor(Number(goalAmount))),
        organizationContact,
      },
      {
        onSuccess: (campaign) => {
          toast.success('Campaign created successfully!');
          onSuccess(campaign.id);
        },
        onError: (error) => {
          const errorMessage = error.message.toLowerCase();
          if (errorMessage.includes('verified') || errorMessage.includes('verification')) {
            toast.error('Verification required', {
              description: 'You must be verified to create campaigns. Please complete the verification process.',
              action: {
                label: 'Verify Now',
                onClick: () => navigate({ to: '/verification' }),
              },
            });
          } else {
            toast.error(`Failed to create campaign: ${error.message}`);
          }
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Your Fundraiser</CardTitle>
        <CardDescription>Share your story and set your fundraising goal</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Campaign Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Help Build a Community Center"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Campaign Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell your story and explain why this cause matters..."
              rows={6}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">{description.length}/2000 characters</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="goalAmount">Fundraising Goal (USD) *</Label>
            <Input
              id="goalAmount"
              type="number"
              value={goalAmount}
              onChange={(e) => setGoalAmount(e.target.value)}
              placeholder="e.g., 5000"
              min="1"
              step="1"
            />
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">Organization Contact Information</h3>
              <p className="text-sm text-muted-foreground mt-1">
                This information will be visible to donors so they can contact you directly with questions or concerns.
              </p>
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                At least one contact method (email or phone) is required. This helps donors reach you for grievances or
                inquiries.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization Name *</Label>
              <Input
                id="organizationName"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g., Community Development Foundation"
                maxLength={200}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPerson">Contact Person</Label>
              <Input
                id="contactPerson"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g., John Doe"
                maxLength={100}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@example.org"
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  maxLength={50}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://www.example.org"
                maxLength={200}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="postalAddress">Postal Address</Label>
              <Textarea
                id="postalAddress"
                value={postalAddress}
                onChange={(e) => setPostalAddress(e.target.value)}
                placeholder="123 Main Street&#10;City, State 12345&#10;Country"
                rows={3}
                maxLength={300}
              />
            </div>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Campaign...
              </>
            ) : (
              'Create Campaign'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
