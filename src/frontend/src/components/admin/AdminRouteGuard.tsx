import React from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useIsCallerAdmin } from '../../hooks/useAdminVerification';
import AccessDenied from './AccessDenied';
import { Loader2 } from 'lucide-react';

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: isAdmin, isLoading: adminCheckLoading } = useIsCallerAdmin();

  if (!isAuthenticated) {
    return (
      <AccessDenied
        title="Sign In Required"
        message="You need to be signed in to access the admin panel."
        action={{
          label: loginStatus === 'logging-in' ? 'Signing in...' : 'Sign In to Continue',
          onClick: login,
          disabled: loginStatus === 'logging-in',
        }}
      />
    );
  }

  if (adminCheckLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="flex flex-col items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <AccessDenied
        title="Access Denied"
        message="You do not have administrator privileges to access this page. Only administrators can access the admin panel."
      />
    );
  }

  return <>{children}</>;
}
