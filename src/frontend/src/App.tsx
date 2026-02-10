import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useCurrentUserProfile';
import Header from './components/layout/Header';
import ProfileSetupDialog from './components/auth/ProfileSetupDialog';
import HomePage from './pages/HomePage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import StartFundraiserPage from './pages/StartFundraiserPage';
import MyCampaignsPage from './pages/MyCampaignsPage';
import VerificationPage from './pages/VerificationPage';
import AdminLandingPage from './pages/AdminLandingPage';
import AdminVerificationReviewPage from './pages/AdminVerificationReviewPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminLayout from './components/admin/AdminLayout';
import AdminRouteGuard from './components/admin/AdminRouteGuard';
import AppLayout from './components/layout/AppLayout';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

function Layout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      {showProfileSetup && <ProfileSetupDialog />}
    </div>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <AppLayout>
      <HomePage />
    </AppLayout>
  ),
});

const campaignRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/campaign/$campaignId',
  component: () => (
    <AppLayout>
      <CampaignDetailPage />
    </AppLayout>
  ),
});

const startFundraiserRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/start-fundraiser',
  component: () => (
    <AppLayout>
      <StartFundraiserPage />
    </AppLayout>
  ),
});

const myCampaignsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-campaigns',
  component: () => (
    <AppLayout>
      <MyCampaignsPage />
    </AppLayout>
  ),
});

const verificationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/verification',
  component: () => (
    <AppLayout>
      <VerificationPage />
    </AppLayout>
  ),
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminRouteGuard>
      <AdminLayout>
        <AdminLandingPage />
      </AdminLayout>
    </AdminRouteGuard>
  ),
});

const adminVerificationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/verification',
  component: () => (
    <AdminRouteGuard>
      <AdminLayout>
        <AdminVerificationReviewPage />
      </AdminLayout>
    </AdminRouteGuard>
  ),
});

const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users',
  component: () => (
    <AdminRouteGuard>
      <AdminLayout>
        <AdminUsersPage />
      </AdminLayout>
    </AdminRouteGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  campaignRoute,
  startFundraiserRoute,
  myCampaignsRoute,
  verificationRoute,
  adminRoute,
  adminVerificationRoute,
  adminUsersRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
