import React from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, ShieldCheck, Users } from 'lucide-react';

export default function AdminNav() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/verification', label: 'Verification Review', icon: ShieldCheck },
    { path: '/admin/users', label: 'User Management', icon: Users },
  ];

  return (
    <nav className="flex flex-wrap gap-2 p-4 bg-card rounded-lg border shadow-sm">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentPath === item.path;
        return (
          <Button
            key={item.path}
            variant={isActive ? 'default' : 'ghost'}
            size="sm"
            onClick={() => navigate({ to: item.path })}
            className="gap-2"
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Button>
        );
      })}
    </nav>
  );
}
