'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAttendance } from '@/lib/hooks/useAttendance';
import { useAuth } from '@/lib/auth';
import { formatTime } from '@/lib/utils/dates';
import { Clock, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export function AttendanceCard() {
  const { user } = useAuth();
  const { todayAttendance, loading, punchIn, punchOut, isPunchedIn, isPunchedOut, hasNotPunched } = useAttendance(user?.uid);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePunch = async () => {
    if (!user) return;

    setIsProcessing(true);
    try {
      // Try to get location
      let location: { lat: number; lng: number } | undefined;
      
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 60000,
            });
          });
          
          location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
        } catch (geoError) {
          console.log('Location not available:', geoError);
        }
      }

      if (isPunchedIn) {
        await punchOut(location);
        toast.success('Punched out successfully');
      } else {
        await punchIn(location);
        toast.success('Punched in successfully');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update attendance');
    } finally {
      setIsProcessing(false);
    }
  };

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

  const getStatusIcon = () => {
    if (isPunchedOut) return <CheckCircle className="h-5 w-5 text-green-500" />;
    if (isPunchedIn) return <AlertCircle className="h-5 w-5 text-amber-500" />;
    return <Clock className="h-5 w-5 text-slate-400" />;
  };

  const getStatusText = () => {
    if (isPunchedOut) return 'Work completed for today';
    if (isPunchedIn) return `Punched in at ${formatTime(todayAttendance!.firstPunchAt!)}`;
    return 'Not punched in yet';
  };

  const getButtonText = () => {
    if (isPunchedOut) return 'Already completed';
    if (isPunchedIn) return isProcessing ? 'Punching out...' : 'Punch Out';
    return isProcessing ? 'Punching in...' : 'Punch In';
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2">
          {getStatusIcon()}
          <span>Today's Attendance</span>
        </CardTitle>
        <CardDescription>
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">Status:</span>
          <span className="font-medium">{getStatusText()}</span>
        </div>

        {todayAttendance?.firstPunchAt && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">First Punch:</span>
            <span className="font-medium">{formatTime(todayAttendance.firstPunchAt)}</span>
          </div>
        )}

        {todayAttendance?.lastPunchAt && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Last Punch:</span>
            <span className="font-medium">{formatTime(todayAttendance.lastPunchAt)}</span>
          </div>
        )}

        {todayAttendance?.geo && (
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <MapPin className="h-3 w-3" />
            <span>Location captured</span>
          </div>
        )}

        <Button
          onClick={handlePunch}
          disabled={isProcessing || !!isPunchedOut}
          className="w-full"
          variant={isPunchedIn ? "destructive" : "default"}
        >
          {getButtonText()}
        </Button>
      </CardContent>
    </Card>
  );
}