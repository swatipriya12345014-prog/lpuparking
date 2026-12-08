import React, { useEffect, useState } from 'react';
import { Bike, Camera, Car, CheckCircle2, Plus, Star, Trash2, User } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { DeleteConfirmDialog } from '@/components/parking/DeleteConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import type { Vehicle, VehicleType } from '@/types/parking';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, uploadPhoto } = useParking();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [preferredVehicleId, setPreferredVehicleId] = useState(user?.preferred_vehicle_id || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.profile_image || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newVehicleType, setNewVehicleType] = useState<VehicleType>('Four Wheeler');
  const [newVehicleName, setNewVehicleName] = useState('');
  const [newVehicleReg, setNewVehicleReg] = useState('');
  const [addingVehicle, setAddingVehicle] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPreferredVehicleId(user.preferred_vehicle_id || '');
      setAvatarUrl(user.profile_image || '');
    }
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadPhoto(file);
      setAvatarUrl(url);
      await updateProfile({ profile_image: url });
      showToast({ type: 'success', title: 'Profile photo updated!' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Photo upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload avatar.',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast({ type: 'error', title: 'Name required', description: 'Please enter your full name.' });
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        preferred_vehicle_id: preferredVehicleId || null,
      });
      if (preferredVehicleId) {
        await updateVehicle(preferredVehicleId, { is_default: true });
      }
      showToast({ type: 'success', title: 'Profile saved!' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to update profile',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleName.trim() && !newVehicleReg.trim()) {
      showToast({
        type: 'error',
        title: 'Vehicle details needed',
        description: 'Enter a vehicle name or registration number.',
      });
      return;
    }
    setAddingVehicle(true);
    try {
      await addVehicle({
        vehicle_type: newVehicleType,
        vehicle_name: newVehicleName.trim() || null,
        registration_number: newVehicleReg.trim() || null,
        is_default: vehicles.length === 0,
      });
      setNewVehicleName('');
      setNewVehicleReg('');
      showToast({ type: 'success', title: 'Vehicle added to your profile!' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not add vehicle',
        description: err instanceof Error ? err.message : 'Try again.',
      });
    } finally {
      setAddingVehicle(false);
    }
  };

  return (
    <DashboardLayout
      title="Profile"
      subtitle="Manage your driver profile, photo, and saved vehicles."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Driver Information
            </h2>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user?.full_name || 'Profile'}
                  className="h-16 w-16 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-electric-600 text-xl font-extrabold text-white">
                  {(user?.full_name || 'D').charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <label
                  htmlFor="avatar-upload"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Change Photo
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
                <p className="mt-1 text-xs text-slate-500">JPG or PNG up to 5 MB</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Full name
                </label>
                <Input
                  id="profile-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Email address
                </label>
                <Input id="profile-email" value={user?.email || ''} disabled />
              </div>

              <div>
                <label
                  htmlFor="preferred-vehicle"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Preferred vehicle
                </label>
                <Select
                  id="preferred-vehicle"
                  value={preferredVehicleId}
                  onChange={(e) => setPreferredVehicleId(e.target.value)}
                >
                  <option value="">None selected</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vehicle_name || v.vehicle_type}
                      {v.registration_number ? ` (${v.registration_number})` : ''}
                    </option>
                  ))}
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={savingProfile}>
                <User className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Saved Vehicles */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              My Vehicles ({vehicles.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Save multiple two-wheelers or cars for one-tap selection when parking.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <form
              onSubmit={handleAddVehicle}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div>
                <label
                  htmlFor="new-vtype"
                  className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  Type
                </label>
                <Select
                  id="new-vtype"
                  value={newVehicleType}
                  onChange={(e) => setNewVehicleType(e.target.value as VehicleType)}
                >
                  <option value="Four Wheeler">Four Wheeler</option>
                  <option value="Two Wheeler">Two Wheeler</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
              <div>
                <label
                  htmlFor="new-vname"
                  className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  Name / Model
                </label>
                <Input
                  id="new-vname"
                  placeholder="e.g. Activa 6G"
                  value={newVehicleName}
                  onChange={(e) => setNewVehicleName(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="new-vreg"
                  className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  Reg. Number
                </label>
                <Input
                  id="new-vreg"
                  placeholder="PB-08-XX-0001"
                  value={newVehicleReg}
                  onChange={(e) => setNewVehicleReg(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={addingVehicle}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </form>

            {vehicles.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No vehicles saved yet. Add one above for faster parking saves.
              </p>
            ) : (
              <div className="space-y-3">
                {vehicles.map((v) => {
                  const Icon = v.vehicle_type === 'Two Wheeler' ? Bike : Car;
                  return (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-50 text-electric-600 dark:bg-electric-600/20 dark:text-blue-400">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {v.vehicle_name || v.vehicle_type}
                            </p>
                            {v.is_default && (
                              <Badge variant="green">
                                <CheckCircle2 className="h-3 w-3" />
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {v.vehicle_type}
                            {v.registration_number ? ` • ${v.registration_number}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!v.is_default && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={async () => {
                              await updateVehicle(v.id, { is_default: true });
                              showToast({ type: 'success', title: 'Default vehicle updated' });
                            }}
                          >
                            <Star className="h-3.5 w-3.5" />
                            Set Default
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outlineDanger"
                          onClick={() => setDeleteTarget(v)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        description={`Remove "${deleteTarget?.vehicle_name || deleteTarget?.vehicle_type}" from your saved vehicles?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteVehicle(deleteTarget.id);
          showToast({ type: 'info', title: 'Vehicle removed' });
          setDeleteTarget(null);
        }}
      />
    </DashboardLayout>
  );
};
