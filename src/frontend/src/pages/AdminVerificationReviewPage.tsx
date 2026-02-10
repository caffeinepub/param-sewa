import React, { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetUserVerificationStatus,
  useGetUserVerificationData,
  useApproveVerification,
  useRejectVerification,
} from '../hooks/useAdminVerification';
import { useGetUserProfile } from '../hooks/useAdminUsers';
import { useExternalBlobObjectUrl } from '../hooks/useExternalBlobObjectUrl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, AlertCircle, CheckCircle, Clock, XCircle, ShieldCheck, Search, FileText, User } from 'lucide-react';

export default function AdminVerificationReviewPage() {
  const { identity } = useInternetIdentity();
  const [userPrincipal, setUserPrincipal] = useState('');
  const [searchedPrincipal, setSearchedPrincipal] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const { data: userStatus, isLoading: statusLoading, error: statusError } = useGetUserVerificationStatus(searchedPrincipal);
  const { data: verificationData, isLoading: dataLoading } = useGetUserVerificationData(searchedPrincipal);
  const { data: userProfile, isLoading: profileLoading } = useGetUserProfile(searchedPrincipal);
  const { mutate: approve, isPending: approving } = useApproveVerification();
  const { mutate: reject, isPending: rejecting } = useRejectVerification();

  const aadhaarBlob = verificationData?.request.aadhaarCardPhoto;
  const panBlob = verificationData?.request.panOrTinCardPhoto;

  const { objectUrl: aadhaarUrl, isLoading: aadhaarLoading, error: aadhaarError } = useExternalBlobObjectUrl(aadhaarBlob);
  const { objectUrl: panUrl, isLoading: panLoading, error: panError } = useExternalBlobObjectUrl(panBlob);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userPrincipal.trim()) {
      toast.error('Please enter a user principal');
      return;
    }
    setSearchedPrincipal(userPrincipal.trim());
    setNotes('');
  };

  const handleApprove = () => {
    if (!searchedPrincipal) return;

    approve(
      { userPrincipal: searchedPrincipal, notes: notes.trim() || null },
      {
        onSuccess: () => {
          toast.success('User verification approved successfully!');
          setNotes('');
        },
        onError: (error) => {
          toast.error(`Failed to approve verification: ${error.message}`);
        },
      }
    );
  };

  const handleReject = () => {
    if (!searchedPrincipal) return;

    reject(
      { userPrincipal: searchedPrincipal, notes: notes.trim() || null },
      {
        onSuccess: () => {
          toast.success('User verification rejected.');
          setNotes('');
        },
        onError: (error) => {
          toast.error(`Failed to reject verification: ${error.message}`);
        },
      }
    );
  };

  const getStatusBadge = (status: string) => {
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
            Pending Review
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="default" className="gap-1 bg-green-600">
            <CheckCircle className="h-3 w-3" />
            Approved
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

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <ShieldCheck className="h-12 w-12 mx-auto text-primary" />
        <h1 className="text-3xl font-bold">Verification Review</h1>
        <p className="text-muted-foreground">Review and manage user verification requests</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Look Up User</CardTitle>
          <CardDescription>Enter a user's Principal ID to view their verification status</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userPrincipal">User Principal ID</Label>
              <Input
                id="userPrincipal"
                value={userPrincipal}
                onChange={(e) => setUserPrincipal(e.target.value)}
                placeholder="e.g., xxxxx-xxxxx-xxxxx-xxxxx-xxx"
              />
            </div>
            <Button type="submit" className="w-full gap-2">
              <Search className="h-4 w-4" />
              Look Up User
            </Button>
          </form>
        </CardContent>
      </Card>

      {searchedPrincipal && (
        <>
          {(statusLoading || dataLoading || profileLoading) && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {statusError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to load verification status. Please check the Principal ID and try again.
              </AlertDescription>
            </Alert>
          )}

          {userStatus && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    User Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Principal ID</Label>
                    <p className="font-mono text-xs break-all bg-muted p-2 rounded">{searchedPrincipal}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Profile Name</Label>
                    {userProfile ? (
                      <p className="font-medium">{userProfile.name}</p>
                    ) : (
                      <p className="text-muted-foreground italic">No profile set</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Verification Status</Label>
                    <div>{getStatusBadge(userStatus)}</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Verification Details</CardTitle>
                    {getStatusBadge(userStatus)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {userStatus === 'pendingSubmission' && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        This user has not submitted verification details yet.
                      </AlertDescription>
                    </Alert>
                  )}

                  {verificationData && verificationData.status === 'submitted' && (
                    <>
                      <Alert className="bg-blue-50 border-blue-200">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <AlertDescription className="text-blue-800">
                          This verification request is pending review. Please review the submitted information
                          and approve or reject accordingly.
                        </AlertDescription>
                      </Alert>

                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">First Name</Label>
                            <p className="font-medium">{verificationData.request.firstName}</p>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">Last Name</Label>
                            <p className="font-medium">{verificationData.request.lastName}</p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-sm text-muted-foreground">Date of Birth</Label>
                          <p className="font-medium">{verificationData.request.dateOfBirth}</p>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-sm text-muted-foreground">Address</Label>
                          <p className="font-medium whitespace-pre-wrap">{verificationData.request.address}</p>
                        </div>

                        <div className="border-t pt-4 space-y-4">
                          <h3 className="font-semibold flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Submitted Documents
                          </h3>

                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Aadhaar Card</Label>
                              {aadhaarLoading && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  <span className="text-sm">Loading document...</span>
                                </div>
                              )}
                              {aadhaarError && (
                                <Alert variant="destructive">
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription>
                                    Failed to load Aadhaar card. {aadhaarError}
                                  </AlertDescription>
                                </Alert>
                              )}
                              {aadhaarUrl && (
                                <div className="border rounded-lg overflow-hidden">
                                  <img
                                    src={aadhaarUrl}
                                    alt="Aadhaar Card"
                                    className="w-full h-auto max-h-96 object-contain bg-muted"
                                  />
                                </div>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label>PAN/TIN Card</Label>
                              {panLoading && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  <span className="text-sm">Loading document...</span>
                                </div>
                              )}
                              {panError && (
                                <Alert variant="destructive">
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription>
                                    Failed to load PAN/TIN card. {panError}
                                  </AlertDescription>
                                </Alert>
                              )}
                              {panUrl && (
                                <div className="border rounded-lg overflow-hidden">
                                  <img
                                    src={panUrl}
                                    alt="PAN/TIN Card"
                                    className="w-full h-auto max-h-96 object-contain bg-muted"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="border-t pt-4 space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="notes">Review Notes (Optional)</Label>
                            <Textarea
                              id="notes"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Add any notes about this verification review..."
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-3">
                            <Button
                              onClick={handleApprove}
                              disabled={approving || rejecting}
                              className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                              {approving ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  Approving...
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Approve Verification
                                </>
                              )}
                            </Button>
                            <Button
                              onClick={handleReject}
                              disabled={approving || rejecting}
                              variant="destructive"
                              className="flex-1"
                            >
                              {rejecting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                  Rejecting...
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Reject Verification
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {verificationData && (verificationData.status === 'approved' || verificationData.status === 'rejected') && (
                    <>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">First Name</Label>
                            <p className="font-medium">{verificationData.request.firstName}</p>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">Last Name</Label>
                            <p className="font-medium">{verificationData.request.lastName}</p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-sm text-muted-foreground">Date of Birth</Label>
                          <p className="font-medium">{verificationData.request.dateOfBirth}</p>
                        </div>

                        <div className="space-y-1">
                          <Label className="text-sm text-muted-foreground">Address</Label>
                          <p className="font-medium whitespace-pre-wrap">{verificationData.request.address}</p>
                        </div>

                        {verificationData.reviewedAt && (
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">Reviewed At</Label>
                            <p className="font-medium">
                              {new Date(Number(verificationData.reviewedAt) / 1000000).toLocaleString()}
                            </p>
                          </div>
                        )}

                        {verificationData.notes && (
                          <div className="space-y-1">
                            <Label className="text-sm text-muted-foreground">Review Notes</Label>
                            <p className="font-medium whitespace-pre-wrap">{verificationData.notes}</p>
                          </div>
                        )}
                      </div>

                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          This verification has already been reviewed and {verificationData.status === 'approved' ? 'approved' : 'rejected'}.
                        </AlertDescription>
                      </Alert>
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
