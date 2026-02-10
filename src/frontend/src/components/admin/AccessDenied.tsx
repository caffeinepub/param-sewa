import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ShieldAlert, AlertCircle } from 'lucide-react';

interface AccessDeniedProps {
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

export default function AccessDenied({ title, message, action }: AccessDeniedProps) {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-4">
          <ShieldAlert className="h-16 w-16 mx-auto text-destructive" />
          <h1 className="text-3xl font-bold">{title}</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Access Denied:</strong> {message}
          </AlertDescription>
        </Alert>
        {action && (
          <div className="flex justify-center">
            <Button onClick={action.onClick} disabled={action.disabled}>
              {action.label}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
