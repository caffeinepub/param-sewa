import React, { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetVerificationStatus, useSubmitVerification } from '../hooks/useVerification';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, AlertCircle, CheckCircle, Clock, XCircle, ShieldCheck, Upload } from 'lucide-react';

export default function VerificationPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: status, isLoading: statusLoading, isFetched } = useGetVerificationStatus();
  const { mutate: submitVerification, isPending } = useSubmitVerification();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [panTinFile, setPanTinFile] = useState<File | null>(null);

  const canSubmit = status === 'pendingSubmission' || status === 'rejected';

  const handleAadhaarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Aadhaar card photo must be less than 5MB');
        e.target.value = '';
        return;
      }
      setAadhaarFile(file);
    }
  };

  const handlePanTinFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('PAN/TIN card photo must be less than 5MB');
        e.target.value = '';
        return;
      }
      setPanTinFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim() || !dateOfBirth.trim() || !address.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!aadhaarFile) {
      toast.error('Aadhaar Card photo is required');
      return;
    }

    if (!panTinFile) {
      toast.error('PAN Card or TIN Card photo is required');
      return;
    }

    submitVerification(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth: dateOfBirth.trim(),
        address: address.trim(),
        aadhaarFile,
        panTinFile,
      },
      {
        onSuccess: () => {
          toast.success('Verification request submitted successfully! Our team will review it shortly.');
          setFirstName('');
          setLastName('');
          setDateOfBirth('');
          setAddress('');
          setAadhaarFile(null);
          setPanTinFile(null);
          // Reset file inputs
          const aadhaarInput = document.getElementById('aadhaarFile') as HTMLInputElement;
          const panTinInput = document.getElementById('panTinFile') as HTMLInputElement;
          if (aadhaarInput) aadhaarInput.value = '';
          if (panTinInput) panTinInput.value = '';
        },
        onError: (error) => {
          toast.error(`Failed to submit verification: ${error.message}`);
        },
      }
    );
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'pendingSubmission':
        return (
          <Badge variant="secondary" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Not Submitted
          </Badge>
        );
      case 'submitted':
        return (
          <Badge variant="default" className="gap-1 bg-blue-600">
            <Clock className="h-3 w-3" />
            Under Review
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="default" className="gap-1 bg-green-600">
            <CheckCircle className="h-3 w-3" />
            Verified
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'pendingSubmission':
        return 'You need to submit your verification details to create campaigns and make donations.';
      case 'submitted':
        return 'Your verification request is under review. Our team will process it shortly. You will be able to create campaigns and donate once approved.';
      case 'approved':
        return 'Your account is verified! You can now create fundraising campaigns and make donations.';
      case 'rejected':
        return 'Your verification request was rejected. Please review your information and submit again with accurate details.';
      default:
        return '';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <ShieldCheck className="h-16 w-16 mx-auto text-primary" />
            <h1 className="text-3xl font-bold">Account Verification</h1>
            <p className="text-muted-foreground">Verify your identity to create campaigns and donate</p>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>You need to be signed in to access verification.</AlertDescription>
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

  if (statusLoading || !isFetched) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <ShieldCheck className="h-12 w-12 mx-auto text-primary" />
          <h1 className="text-3xl font-bold">Account Verification</h1>
          <p className="text-muted-foreground">
            Verify your identity to comply with donation regulations
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Verification Status</CardTitle>
              {getStatusBadge()}
            </div>
            <CardDescription>{getStatusMessage()}</CardDescription>
          </CardHeader>
        </Card>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Important Notice:</strong> This platform performs manual verification of user information.
            We do not automatically verify against government databases. All submissions are reviewed by our
            team to ensure compliance with donation regulations. Please provide accurate information.
          </AlertDescription>
        </Alert>

        {canSubmit && (
          <Card>
            <CardHeader>
              <CardTitle>Submit Verification Details</CardTitle>
              <CardDescription>
                Please provide accurate information for manual review. All fields are required.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter your first name"
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter your last name"
                      maxLength={100}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your complete address"
                    rows={4}
                    maxLength={500}
                    required
                  />
                  <p className="text-xs text-muted-foreground">{address.length}/500 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aadhaarFile">Aadhaar Card Photo (Required) *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="aadhaarFile"
                      type="file"
                      accept="image/*"
                      onChange={handleAadhaarFileChange}
                      required
                      className="cursor-pointer"
                    />
                    {aadhaarFile && <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload a clear photo of your Aadhaar card (max 5MB). This document is required for manual verification.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="panTinFile">PAN Card or TIN Card Photo (Required) *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="panTinFile"
                      type="file"
                      accept="image/*"
                      onChange={handlePanTinFileChange}
                      required
                      className="cursor-pointer"
                    />
                    {panTinFile && <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload a clear photo of your PAN card or TIN card (max 5MB). This document is required for manual verification.
                  </p>
                </div>

                <Alert className="bg-amber-50 border-amber-200">
                  <Upload className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    Both identity documents are mandatory for verification. Please ensure the photos are clear and all details are visible.
                  </AlertDescription>
                </Alert>

                <Button 
                  type="submit" 
                  disabled={isPending || !aadhaarFile || !panTinFile} 
                  className="w-full"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit for Verification'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {status === 'submitted' && (
          <Alert className="bg-blue-50 border-blue-200">
            <Clock className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Your verification is being reviewed. This typically takes 1-2 business days. You will be notified
              once the review is complete.
            </AlertDescription>
          </Alert>
        )}

        {status === 'approved' && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Your account is verified! You can now create fundraising campaigns and make donations to support
              causes you care about.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
