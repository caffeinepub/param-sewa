import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Users, BarChart3, ArrowRight } from 'lucide-react';

export default function AdminLandingPage() {
  const navigate = useNavigate();

  const adminTools = [
    {
      title: 'Verification Review',
      description: 'Review and manage user verification requests. Approve or reject KYC submissions.',
      icon: ShieldCheck,
      path: '/admin/verification',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'User Management',
      description: 'View all users, their profiles, verification status, and approval status.',
      icon: Users,
      path: '/admin/users',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage users, review verifications, and oversee platform operations
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {adminTools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Card key={tool.path} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${tool.bgColor} flex items-center justify-center mb-4`}>
                  <Icon className={`h-6 w-6 ${tool.color}`} />
                </div>
                <CardTitle>{tool.title}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => navigate({ to: tool.path })} className="w-full gap-2">
                  Open {tool.title}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-amber-50 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-900">
            <BarChart3 className="h-5 w-5" />
            Security Notice
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-amber-800">
          <p>
            All admin actions are secured by Internet Identity authentication and backend authorization checks. Only
            verified administrators can access sensitive user data and perform administrative operations.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
