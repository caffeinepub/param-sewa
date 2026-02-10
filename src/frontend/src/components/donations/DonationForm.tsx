import React, { useState } from 'react';
import { useDonate } from '../../hooks/useDonate';
import { useIsVerified } from '../../hooks/useVerification';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Heart } from 'lucide-react';
import type { CampaignId } from '../../backend';

interface DonationFormProps {
  campaignId: CampaignId;
}

export default function DonationForm({ campaignId }: DonationFormProps) {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const { mutate: donate, isPending } = useDonate();
  const { isVerified } = useIsVerified();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isVerified) {
      toast.error('Verification required', {
        description: 'You must complete verification before making donations.',
        action: {
          label: 'Verify Now',
          onClick: () => navigate({ to: '/verification' }),
        },
      });
      return;
    }

    const amountNum = Number(amount);
    if (!amount || amountNum <= 0) {
      toast.error('Please enter a valid donation amount');
      return;
    }

    donate(
      {
        campaignId,
        amount: BigInt(Math.floor(amountNum)),
      },
      {
        onSuccess: () => {
          toast.success('Thank you for your generous donation!');
          setAmount('');
        },
        onError: (error) => {
          const errorMessage = error.message.toLowerCase();
          if (errorMessage.includes('verified') || errorMessage.includes('verification')) {
            toast.error('Verification required', {
              description: 'You must be verified to donate. Please complete the verification process.',
              action: {
                label: 'Verify Now',
                onClick: () => navigate({ to: '/verification' }),
              },
            });
          } else {
            toast.error(`Donation failed: ${error.message}`);
          }
        },
      }
    );
  };

  const quickAmounts = [10, 25, 50, 100, 250];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          Make a Donation
        </CardTitle>
        <CardDescription>Every contribution makes a difference</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Donation Amount (USD) *</Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              min="1"
              step="1"
            />
          </div>

          <div className="space-y-2">
            <Label>Quick Select</Label>
            <div className="grid grid-cols-5 gap-2">
              {quickAmounts.map((amt) => (
                <Button
                  key={amt}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAmount(amt.toString())}
                  className="w-full"
                >
                  ${amt}
                </Button>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Heart className="mr-2 h-4 w-4" />
                Donate ${amount || '0'}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
