import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, MapPin, Monitor, Moon, RotateCcw, Shield, Sun, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { DeleteConfirmDialog } from '@/components/parking/DeleteConfirmDialog';
import { api } from '@/lib/api';
import {
  applyThemePreference,
  getResolvedTheme,
  getStoredThemePreference,
} from '@/lib/theme';
import { useAuth } from '@/context/AuthContext';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import type { ThemePreference } from '@/types/parking';

export const SettingsPage: React.FC = () => {
  const { user, token, mode, updateProfile, deleteAccount } = useAuth();
  const { refreshAll } = useParking();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [themePref, setThemePref] = useState<ThemePreference>(() => getStoredThemePreference());
  const systemResolved = getResolvedTheme('system');

  const [remindersEnabled, setRemindersEnabled] = useState(
    user?.notification_preferences?.parkingReminders ?? true
  );
  const [defaultShareHours, setDefaultShareHours] = useState(
    user?.privacy_settings?.defaultShareHours ?? 4
  );
  const [saveGpsHistory, setSaveGpsHistory] = useState(
    user?.privacy_settings?.saveGpsHistory ?? true
  );
  const [geoPermission, setGeoPermission] = useState<string>('checking...');
  const [notifPermission, setNotifPermission] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => setGeoPermission(res.state))
        .catch(() => setGeoPermission('prompt'));
    } else {
      setGeoPermission('unknown');
    }
  }, []);

  const handleThemeChange = (next: ThemePreference) => {
    setThemePref(next);
    applyThemePreference(next);
    showToast({
      type: 'info',
      title: 'Theme updated',
      description:
        next === 'system'
          ? `Following system preference (${systemResolved})`
          : `Switched to ${next} mode`,
    });
  };

  const handleSavePreferences = async () => {
    try {
      await updateProfile({
        notification_preferences: {
          parkingReminders: remindersEnabled,
          soundAlerts: false,
          reminderLeadMinutes: 15,
        },
        privacy_settings: {
          defaultShareHours,
          saveGpsHistory,
        },
      });
      showToast({ type: 'success', title: 'Settings saved!' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save preferences.',
      });
    }
  };

  const handleRequestBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showToast({ type: 'info', title: 'Browser notifications not supported here.' });
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
  };

  const handleResetDemo = async () => {
    if (!token) return;
    await api.resetDemoData(token);
    await refreshAll();
    showToast({ type: 'success', title: 'Demo data restored to defaults!' });
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Customize theme, notifications, location permissions, and privacy."
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Theme Preference (3-state control per Modern Web Guidance) */}
        <Card>
          <CardHeader>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Theme Preference
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose whether to follow your OS setting or pin Light / Dark mode.
            </p>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {[
              {
                id: 'system' as ThemePreference,
                label: `System (Currently ${systemResolved})`,
                icon: Monitor,
              },
              { id: 'light' as ThemePreference, label: 'Light Mode', icon: Sun },
              { id: 'dark' as ThemePreference, label: 'Dark Mode', icon: Moon },
            ].map((opt) => {
              const Icon = opt.icon;
              const selected = themePref === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleThemeChange(opt.id)}
                  aria-pressed={selected}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left text-sm font-semibold transition ${
                    selected
                      ? 'border-electric-600 bg-electric-50 text-electric-700 dark:bg-electric-600/20 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Bell className="h-4 w-4 text-electric-600" />
              Notification Preferences
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Enable parking reminder alerts
                </p>
                <p className="text-xs text-slate-500">
                  Receive in-app and browser alerts when your parking timer expires.
                </p>
              </div>
              <input
                type="checkbox"
                checked={remindersEnabled}
                onChange={(e) => setRemindersEnabled(e.target.checked)}
                className="h-5 w-5 accent-electric-600"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span>
                Browser Notification Permission:{' '}
                <Badge variant={notifPermission === 'granted' ? 'green' : 'amber'}>
                  {notifPermission}
                </Badge>
              </span>
              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <Button size="sm" variant="secondary" onClick={handleRequestBrowserNotifications}>
                  Allow Browser Alerts
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location Permissions */}
        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-electric-600" />
              Location Permissions Information
            </h2>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <p>
              Current browser Geolocation permission:{' '}
              <Badge variant={geoPermission === 'granted' ? 'green' : 'slate'}>
                {geoPermission}
              </Badge>
            </p>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              GPS coordinates are only requested when you tap &ldquo;Use Current GPS&rdquo; or open
              Find My Vehicle. You can always use manual floor, zone, row, slot, and map selection
              without granting GPS permission.
            </p>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Shield className="h-4 w-4 text-electric-600" />
              Privacy Settings
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="default-share-hours"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Default Share Link Expiry
                </label>
                <Select
                  id="default-share-hours"
                  value={defaultShareHours}
                  onChange={(e) => setDefaultShareHours(Number(e.target.value))}
                >
                  <option value={1}>1 hour</option>
                  <option value={4}>4 hours</option>
                  <option value={12}>12 hours</option>
                  <option value={24}>24 hours</option>
                </Select>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Save GPS coordinates in history
                </span>
                <input
                  type="checkbox"
                  checked={saveGpsHistory}
                  onChange={(e) => setSaveGpsHistory(e.target.checked)}
                  className="h-5 w-5 accent-electric-600"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button onClick={handleSavePreferences}>Save Preferences</Button>
              {mode === 'demo' && (
                <Button variant="secondary" onClick={handleResetDemo}>
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Seed Data
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200 dark:border-red-900/50">
          <CardHeader>
            <h2 className="text-base font-bold text-red-700 dark:text-red-400">Delete Account</h2>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Permanently remove your profile, saved vehicles, and all parking sessions.
            </p>
            <Button variant="danger" onClick={() => setDeleteDialogOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        title="Delete Your Account?"
        confirmLabel="Delete Account"
        loading={deletingAccount}
        description="This will permanently delete your account, vehicles, and parking history. This cannot be undone."
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={async () => {
          setDeletingAccount(true);
          try {
            await deleteAccount();
            showToast({ type: 'info', title: 'Account deleted' });
            navigate('/');
          } finally {
            setDeletingAccount(false);
          }
        }}
      />
    </DashboardLayout>
  );
};
