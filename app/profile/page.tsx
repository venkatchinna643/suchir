'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';
import { useProfiles } from '@/lib/hooks/useProfiles';
import { useUnitsAndDepartments } from '@/lib/hooks/useUnitsAndDepartments';
import { User, Building2, Briefcase, Calendar, Mail, Phone, Edit, Save, X } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user } = useAuth();
  const { profiles, updateProfile } = useProfiles();
  const { units, departments } = useUnitsAndDepartments();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
  });

  const userProfile = profiles.find(p => p.uid === user?.uid);
  const userUnit = units.find(u => u.id === userProfile?.unitId);
  const userDepartment = departments.find(d => d.id === userProfile?.departmentId);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        fullName: userProfile.fullName || '',
        phone: userProfile.phone || '',
      });
    }
  }, [userProfile]);

  const handleSave = async () => {
    if (!user?.uid) return;

    try {
      await updateProfile(user.uid, formData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    }
  };

  const handleCancel = () => {
    if (userProfile) {
      setFormData({
        fullName: userProfile.fullName || '',
        phone: userProfile.phone || '',
      });
    }
    setIsEditing(false);
  };

  if (!userProfile) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto"></div>
            <p className="text-slate-600 mt-4">Loading profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Profile</h1>
            <p className="text-slate-600 mt-1">Manage your personal information</p>
          </div>
          
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex space-x-2">
              <Button onClick={handleSave} size="sm">
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button onClick={handleCancel} variant="outline" size="sm">
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Personal Information</span>
              </CardTitle>
              <CardDescription>Your basic profile information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    />
                  ) : (
                    <div className="mt-1 text-sm font-medium">{userProfile.fullName}</div>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="mt-1 text-sm font-medium text-slate-600">{userProfile.email}</div>
                  <div className="text-xs text-slate-500">Cannot be changed</div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter phone number"
                    />
                  ) : (
                    <div className="mt-1 text-sm font-medium">
                      {userProfile.phone || 'Not provided'}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="designation">Designation</Label>
                  <div className="mt-1 text-sm font-medium">{userProfile.designation}</div>
                </div>

                <div>
                  <Label htmlFor="joinDate">Join Date</Label>
                  <div className="mt-1 text-sm font-medium">
                    {new Date(userProfile.joinDate).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <Label htmlFor="role">Role</Label>
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                      {userProfile.role}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5" />
                  <span>Work Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Unit</Label>
                  <div className="mt-1 flex items-center space-x-2">
                    <div className="text-sm font-medium">{userUnit?.name}</div>
                    <span className="text-xs text-slate-500">({userUnit?.code})</span>
                  </div>
                </div>

                <div>
                  <Label>Department</Label>
                  <div className="mt-1 flex items-center space-x-2">
                    <div className="text-sm font-medium">{userDepartment?.name}</div>
                    <span className="text-xs text-slate-500">({userDepartment?.code})</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="/attendance">
                    <Calendar className="h-4 w-4 mr-2" />
                    View Attendance
                  </a>
                </Button>
                
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="/leaves">
                    <Calendar className="h-4 w-4 mr-2" />
                    Manage Leaves
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}