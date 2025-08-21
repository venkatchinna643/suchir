'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AttendanceCard } from '@/components/dashboard/AttendanceCard';
import { LeavesSummary } from '@/components/dashboard/LeavesSummary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnnouncements } from '@/lib/hooks/useAnnouncements';
import { useAuth } from '@/lib/auth';
import { useProfiles } from '@/lib/hooks/useProfiles';
import { Megaphone, Users, TrendingUp, Calendar } from 'lucide-react';
import Link from 'next/link';

function AnnouncementsPreview() {
  const { user } = useAuth();
  const { profiles } = useProfiles();
  const userProfile = profiles.find(p => p.uid === user?.uid);
  const { announcements, loading } = useAnnouncements(userProfile?.unitId, user?.role);

  const recentAnnouncements = announcements.slice(0, 3);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2">
          <Megaphone className="h-5 w-5 text-purple-500" />
          <span>Recent Announcements</span>
        </CardTitle>
        <CardDescription>Latest updates and news</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : recentAnnouncements.length > 0 ? (
          <>
            {recentAnnouncements.map((announcement) => (
              <div key={announcement.id} className="border-l-4 border-purple-200 pl-3 py-2">
                <div className="font-medium text-sm line-clamp-1">{announcement.title}</div>
                <div className="text-xs text-slate-600 line-clamp-2">{announcement.body}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {new Date(announcement.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
            <Link href="/announcements">
              <div className="text-center pt-2">
                <span className="text-sm text-purple-600 hover:text-purple-800 font-medium">
                  View all announcements →
                </span>
              </div>
            </Link>
          </>
        ) : (
          <div className="text-center py-4 text-slate-500">
            <p className="text-sm">No announcements yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function QuickStats() {
  const { user } = useAuth();
  const { profiles } = useProfiles();

  const stats = [
    {
      title: 'Total Employees',
      value: profiles.length,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Active Today',
      value: Math.floor(profiles.length * 0.85), // Mock active percentage
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Leave Requests',
      value: 8, // Mock pending leaves
      icon: Calendar,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
  ];

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            {user?.role === 'admin' ? 'Admin Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-slate-600 mt-1">
            Welcome back! Here's what's happening today.
          </p>
        </div>

        <QuickStats />

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <AttendanceCard />
          <LeavesSummary />
          <AnnouncementsPreview />
        </div>
      </div>
    </DashboardLayout>
  );
}