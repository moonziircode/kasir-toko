import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LogOut, X } from 'lucide-react';

interface LogoutModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function LogoutModal({ onConfirm, onCancel }: LogoutModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
      <Card className="w-full max-w-sm bg-white shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <LogOut className="w-6 h-6 text-gray-600" />
          </div>
          <CardTitle className="text-gray-900">Confirm Logout</CardTitle>
          <p className="text-gray-500 text-sm">
            Are you sure you want to log out? You will need to sign in again to continue using the POS system.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={onConfirm}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Yes, Logout
          </Button>
          <Button
            onClick={onCancel}
            variant="outline"
            className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}