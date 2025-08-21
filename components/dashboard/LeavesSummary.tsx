'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLeaves } from '@/lib/hooks/useLeaves';
import { useAuth } from '@/lib/auth';
import { Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

export function LeavesSummary() {
  const { user } = useAuth();
  const { leaves, leaveBalances, loading } = useLeaves(user?.uid);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="h-8 bg-slate-200 rounded w-3/4"></div>
            <div className="h-10 bg-slate-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const pendingLeaves = leaves.filter(leave => leave.status === 'pending').length;
  const totalBalance = Object.values(leaveBalances).reduce((sum, balance) => sum + balance.balance, 0);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-blue-500" />
          <span>Leave Summary</span>
        </CardTitle>
        <CardDescription>Your leave status and balances</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{totalBalance}</div>
            <div className="text-xs text-slate-600">Available Days</div>
          </div>
          <div className="text-center p-3 bg-amber-50 rounded-lg">
            <div className="text-2xl font-bold text-amber-600">{pendingLeaves}</div>
            <div className="text-xs text-slate-600">Pending Requests</div>
          </div>
        </div>

        {leaves.slice(0, 2).map((leave) => (
          <div key={leave.id} className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center space-x-3">
              {leave.status === 'approved' ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : leave.status === 'rejected' ? (
                <XCircle className="h-4 w-4 text-red-500" />
              ) : (
                <Clock className="h-4 w-4 text-amber-500" />
              )}
              <div>
                <div className="text-sm font-medium">
                  {leave.startDate} to {leave.endDate}
                </div>
                <div className="text-xs text-slate-600 capitalize">{leave.status}</div>
              </div>
            </div>
            <div className="text-sm font-medium">{leave.days} days</div>
          </div>
        ))}

        <Link href="/leaves">
          <Button variant="outline" className="w-full">
            View All Leaves
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}