import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookmarkCheck,
  CarFront,
  CheckCircle2,
  Clock,
  Compass,
  History,
  MapPin,
  ParkingCircle,
  PlusCircle,
  Share2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GoogleMapView } from '@/components/maps/GoogleMapView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShareParkingDialog } from '@/components/parking/ShareParkingDialog';
import { useAuth } from '@/context/AuthContext';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, formatRelativeDuration } from '@/lib/utils';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const {
    sessions,
    activeSession,
    historySessions,
    vehicles,
    completeParking,
    createShareLink,
    revokeShareLink,
  } = useParking();
  const { showToast } = useToast();

  const [shareOpen, setShareOpen] = useState(false);
  const [completing, setCompleting] = useState(false);

  const uniqueLocations = new Set(
    sessions.map((s) => s.parking_location_name.trim().toLowerCase())
  ).size;

  const lastActivity = sessions[0]
    ? formatDateTime(sessions[0].completed_at || sessions[0].parked_at)
    : 'No activity yet';

  const handleMarkFound = async () => {
    if (!activeSession) return;
    setCompleting(true);
    try {
      await completeParking(activeSession.id);
      showToast({
        type: 'success',
        title: 'Vehicle marked as found!',
        description: 'Session moved to Parking History.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Unable to complete session.',
      });
    } finally {
      setCompleting(false);
    }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'Student';

  return (
    <DashboardLayout
      title={`Welcome back, ${firstName}!`}
      subtitle="Hello, choose an option below or manage your active parking session."
      actions={
        <Link to="/save-parking">
          <Button size="sm">
            <PlusCircle className="h-4 w-4" />
            Save New Parking
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Figma Screen 2: 2x2 Action Tile Grid + Active Summary */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brandnavy-700 dark:text-slate-200">
                Choose an option
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <Link
                to="/save-parking"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-iceblue-200 bg-iceblue-100/80 p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-brandnavy-600/40 hover:bg-iceblue-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-electric-500"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brandnavy-700 text-white shadow-sm transition group-hover:scale-105 dark:bg-electric-600">
                  <MapPin className="h-6 w-6" />
                </span>
                <span className="text-sm font-extrabold text-brandnavy-700 dark:text-white">
                  Save My Parking
                </span>
              </Link>

              <Link
                to="/find-vehicle"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-iceblue-200 bg-iceblue-100/80 p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-brandnavy-600/40 hover:bg-iceblue-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-electric-500"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brandnavy-700 text-white shadow-sm transition group-hover:scale-105 dark:bg-electric-600">
                  <CarFront className="h-6 w-6" />
                </span>
                <span className="text-sm font-extrabold text-brandnavy-700 dark:text-white">
                  Find My Vehicle
                </span>
              </Link>

              <Link
                to="/availability"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-iceblue-200 bg-iceblue-100/80 p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-brandnavy-600/40 hover:bg-iceblue-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-electric-500"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-600 text-white shadow-sm transition group-hover:scale-105">
                  <ParkingCircle className="h-6 w-6" />
                </span>
                <span className="text-sm font-extrabold text-brandnavy-700 dark:text-white">
                  Parking Availability
                </span>
              </Link>

              <Link
                to="/history"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-iceblue-200 bg-iceblue-100/80 p-5 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-brandnavy-600/40 hover:bg-iceblue-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-electric-500"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brandnavy-700 text-white shadow-sm transition group-hover:scale-105 dark:bg-electric-600">
                  <History className="h-6 w-6" />
                </span>
                <span className="text-sm font-extrabold text-brandnavy-700 dark:text-white">
                  Parking History
                </span>
              </Link>
            </div>

            {/* Compact Statistic Strip */}
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Active Parking
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-brandnavy-700 dark:text-white">
                      {activeSession ? '1 Active' : 'None'}
                    </p>
                  </div>
                  <MapPin className="h-5 w-5 text-parkgreen-600" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Total Sessions
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-brandnavy-700 dark:text-white">
                      {sessions.length}
                    </p>
                  </div>
                  <BookmarkCheck className="h-5 w-5 text-electric-600" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Saved Locations
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-brandnavy-700 dark:text-white">
                      {uniqueLocations}
                    </p>
                  </div>
                  <CarFront className="h-5 w-5 text-brandnavy-700 dark:text-blue-400" />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase text-slate-500">
                      Recent Activity
                    </p>
                    <p className="mt-0.5 truncate text-xs font-bold text-slate-800 dark:text-white">
                      {lastActivity}
                    </p>
                  </div>
                  <Activity className="h-5 w-5 shrink-0 text-slate-500" />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right: Current Parking Card + Live Google Map Preview */}
          <div className="space-y-5 lg:col-span-7">
            {activeSession ? (
              <Card className="border-parkgreen-600/30 ring-1 ring-parkgreen-600/10">
                <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="green">Active Parking Spot</Badge>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatRelativeDuration(activeSession.parked_at)} ago
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDateTime(activeSession.parked_at)}
                  </span>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-brandnavy-700 dark:text-white">
                      {activeSession.parking_location_name}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                      {activeSession.building_name || activeSession.vehicle_type}
                      {activeSession.vehicle_name ? ` • ${activeSession.vehicle_name}` : ''}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {[
                      { label: 'Floor', value: activeSession.floor_number || '—' },
                      { label: 'Zone', value: activeSession.parking_zone || '—' },
                      { label: 'Row', value: activeSession.row_number || '—' },
                      { label: 'Slot', value: activeSession.slot_number || '—' },
                    ].map((cell) => (
                      <div
                        key={cell.label}
                        className="rounded-xl border border-iceblue-200 bg-iceblue-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60"
                      >
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          {cell.label}
                        </span>
                        <span className="mt-0.5 block truncate text-sm font-bold text-brandnavy-700 dark:text-white">
                          {cell.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <Link to="/find-vehicle" className="flex-1 sm:flex-none">
                      <Button className="w-full">
                        <Compass className="h-4 w-4" />
                        Find My Vehicle
                      </Button>
                    </Link>
                    <Button variant="success" onClick={handleMarkFound} disabled={completing}>
                      <CheckCircle2 className="h-4 w-4" />
                      {completing ? 'Completing...' : 'I Found My Vehicle'}
                    </Button>
                    <Button variant="secondary" onClick={() => setShareOpen(true)}>
                      <Share2 className="h-4 w-4" />
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <EmptyState
                icon={<CarFront className="h-7 w-7" />}
                title="No Active Parking Saved Yet"
                description={`You have ${vehicles.length} saved vehicle${
                  vehicles.length === 1 ? '' : 's'
                }. Save your parking spot now so you never lose track of your floor or slot.`}
                action={
                  <Link to="/save-parking">
                    <Button size="lg">
                      <PlusCircle className="h-4 w-4" />
                      Save My First Parking
                    </Button>
                  </Link>
                }
              />
            )}

            <Card>
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-base font-bold text-brandnavy-700 dark:text-white">
                  Interactive Map Preview
                </h2>
                <Link
                  to="/find-vehicle"
                  className="text-xs font-semibold text-electric-600 hover:underline"
                >
                  Open Full Map
                </Link>
              </CardHeader>
              <CardContent>
                <GoogleMapView
                  marker={
                    activeSession?.latitude != null && activeSession?.longitude != null
                      ? { lat: activeSession.latitude, lng: activeSession.longitude }
                      : null
                  }
                  markerTitle={activeSession?.parking_location_name || 'Parked Vehicle'}
                  heightClassName="h-60"
                />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent History */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-base font-bold text-brandnavy-700 dark:text-white">
              Recent Parking History
            </h2>
            <Link to="/history" className="text-xs font-semibold text-electric-600 hover:underline">
              View All ({historySessions.length})
            </Link>
          </CardHeader>
          <CardContent>
            {historySessions.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Completed parking trips will appear here once you mark a vehicle as found.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {historySessions.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-iceblue-200 bg-iceblue-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-brandnavy-700 dark:text-white">
                        {item.parking_location_name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.parking_zone || item.vehicle_type}
                        {item.slot_number ? ` • ${item.slot_number}` : ''}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatDateTime(item.parked_at)}
                      </p>
                    </div>
                    <Badge variant="slate">
                      {formatRelativeDuration(item.parked_at, item.completed_at)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ShareParkingDialog
        session={shareOpen ? activeSession : null}
        onClose={() => setShareOpen(false)}
        onCreateShare={createShareLink}
        onRevokeShare={revokeShareLink}
      />
    </DashboardLayout>
  );
};
