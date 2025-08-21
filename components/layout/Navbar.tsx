'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { Building2, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export function Navbar() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign out');
    }
  };

  return (
    <nav className="bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="bg-slate-900 p-2 rounded-lg">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <span className="font-semibold text-slate-900">Suchirs Connect</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {user && (
          <>
            <div className="text-sm text-slate-600">
              <span className="font-medium">{user.email}</span>
              <span className="ml-2 px-2 py-1 bg-slate-100 rounded-full text-xs font-medium">
                {user.role}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-slate-600 hover:text-slate-900"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign out
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}