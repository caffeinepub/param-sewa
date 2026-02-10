import React from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import { useIsCallerAdmin } from '../../hooks/useAdminVerification';
import LoginButton from '../auth/LoginButton';
import { Button } from '@/components/ui/button';
import { Heart, Plus, LayoutGrid, ShieldCheck, Shield } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();
  const isAuthenticated = !!identity;

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img src="/assets/generated/logo-heart-hand.dim_256x256.png" alt="Logo" className="h-10 w-10" />
            <div className="flex flex-col">
              <span className="text-xl font-bold text-foreground">HelpHands</span>
              <span className="text-xs text-muted-foreground">Together we make a difference</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Browse Campaigns
            </Link>
            {isAuthenticated && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate({ to: '/verification' })}
                  className="gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Verification
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate({ to: '/my-campaigns' })}
                  className="gap-2"
                >
                  <LayoutGrid className="h-4 w-4" />
                  My Campaigns
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => navigate({ to: '/start-fundraiser' })}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Start a Fundraiser
                </Button>
                {isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate({ to: '/admin' })}
                    className="gap-2 border-amber-600 text-amber-700 hover:bg-amber-50"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Panel
                  </Button>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center gap-4">
            {isAuthenticated && userProfile && (
              <span className="hidden sm:inline text-sm text-muted-foreground">
                Welcome, <span className="font-medium text-foreground">{userProfile.name}</span>
              </span>
            )}
            <LoginButton />
          </div>
        </div>

        {isAuthenticated && (
          <nav className="md:hidden flex flex-wrap items-center gap-2 mt-4 pt-4 border-t">
            <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/verification' })} className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              Verification
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/my-campaigns' })} className="gap-2">
              <LayoutGrid className="h-4 w-4" />
              My Campaigns
            </Button>
            <Button variant="default" size="sm" onClick={() => navigate({ to: '/start-fundraiser' })} className="gap-2">
              <Plus className="h-4 w-4" />
              Start Fundraiser
            </Button>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate({ to: '/admin' })}
                className="gap-2 border-amber-600 text-amber-700 hover:bg-amber-50"
              >
                <Shield className="h-4 w-4" />
                Admin Panel
              </Button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
