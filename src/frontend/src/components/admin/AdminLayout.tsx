import React from 'react';
import AdminNav from './AdminNav';
import { Shield } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-background">
      <div className="border-b bg-amber-100/80 backdrop-blur">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-amber-900">
            <Shield className="h-5 w-5" />
            <span className="font-semibold text-sm">Administrator Panel</span>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-6">
        <AdminNav />
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
