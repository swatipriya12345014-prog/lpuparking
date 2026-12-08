import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  PlusCircle,
  Share2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GoogleMapView, type LatLngPoint } from '@/components/maps/GoogleMapView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShareParkingDialog } from '@/components/parking/ShareParkingDialog';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import {
  buildGoogleMapsDirectionsLink,
  buildIndoorDirectionsSteps,
  calculateDistanceMeters,
  formatDateTime,
  formatDistance,
  formatRelativeDuration,
} from '@/lib/utils';

export const FindVehiclePage: React.FC = () => {
  const { activeSession, completeParking, createShareLink, revokeShareLink } = useParking();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [userLocation, setUserLocation] = useState<LatLngPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState<string | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const requestUserLocation = (enableRouteAfter = true) => {
    if (!navigator.geolocation) {
      setLocationMsg(
        'Browser geolocation is unavailable. Use the indoor slot instructions or Google Maps link below.'
      );
      return;
    }
    setLocating(true);
    setLocationMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const current = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserLocation(current);
        if (enableRouteAfter) setShowRoute(true);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationMsg(
            'Location permission denied. You can still view your parked vehicle pin and indoor floor/row/slot directions.'
          );
        } else {
          setLocationMsg(
            'Current GPS signal unavailable. Follow your saved indoor clues or open Google Maps externally.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  };

  useEffect(() => {
    if (activeSession?.latitude != null && activeSession?.longitude != null) {
      requestUserLocation(true);
    }
  }, [activeSession?.id]);

  const handleNavigateClick = () => {
    requestUserLocation(true);
    if (activeSession?.latitude != null && activeSession?.longitude != null) {
      setShowRoute(true);
      showToast({
        type: 'info',
        title: 'Route Updated',
        description: 'Showing route to your parked vehicle. Use Google Maps link for turn-by-turn navigation.',
      });
    } else {
      showToast({
        type: 'info',
        title: 'Indoor Navigation Ready',
        description: 'No outdoor GPS coordinates saved — follow the indoor floor, zone, row, and slot steps.',
      });
    }
  };

  const handleFoundVehicle = async () => {
    if (!activeSession) return;
    setCompleting(true);
    try {
      await completeParking(activeSession.id);
      showToast({
        type: 'success',
        title: 'Vehicle Found!',
        description: 'This parking session has been completed and moved to Parking History.',
      });
      navigate('/history');
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to update',
        description: err instanceof Error ? err.message : 'Could not complete parking session.',
      });
    } finally {
      setCompleting(false);
    }
  };

  if (!activeSession) {
    return (
      <DashboardLayout
        title="Find My Vehicle"
        subtitle="Turn-by-turn outdoor directions and indoor floor/slot guidance."
      >
        <EmptyState
          icon={<Compass className="h-8 w-8" />}
          title="No active parking location found. Save your parking location first."
          description="Once you save a parking spot, this page will display your parked pin, walking route, indoor floor/zone/row/slot instructions, and reference photograph."
          action={
            <Link to="/save-parking">
              <Button size="lg">
                <PlusCircle className="h-4 w-4" />
                Save Parking Location
              </Button>
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  const hasCoords = activeSession.latitude != null && activeSession.longitude != null;
  const indoorSteps = buildIndoorDirectionsSteps(activeSession);
  const directMeters =
    hasCoords && userLocation
      ? calculateDistanceMeters(
          userLocation.lat,
          userLocation.lng,
          activeSession.latitude!,
          activeSession.longitude!
        )
      : null;

  return (
    <DashboardLayout
      title="Find My Vehicle"
      subtitle={`Active session at ${activeSession.parking_location_name}`}
      actions={
        <Button size="sm" variant="secondary" onClick={() => setShareOpen(true)}>
          <Share2 className="h-4 w-4" />
          Share Location
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Top Action Banner */}
        <Card className="border-electric-600/30 bg-white dark:bg-slate-900">
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="green">Active Parking</Badge>
                <Badge variant="blue">{activeSession.vehicle_type}</Badge>
                {directMeters !== null && (
                  <Badge variant="slate">{formatDistance(directMeters)} away</Badge>
                )}
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {activeSession.parking_location_name}
              </h2>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                Parked {formatDateTime(activeSession.parked_at)} (
                {formatRelativeDuration(activeSession.parked_at)} elapsed)
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button size="lg" onClick={handleNavigateClick} disabled={locating}>
                <Navigation className="h-4 w-4" />
                Navigate to My Vehicle
              </Button>
              <Button size="lg" variant="success" onClick={handleFoundVehicle} disabled={completing}>
                <CheckCircle2 className="h-4 w-4" />
                {completing ? 'Completing...' : 'I Found My Vehicle'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Google Map */}
          <div className="space-y-4 lg:col-span-7">
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <MapPin className="h-4 w-4 text-parkgreen-600" />
                  Live Vehicle Map &amp; Route
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => requestUserLocation(true)}
                  disabled={locating}
                >
                  <Crosshair className="h-4 w-4 text-electric-600" />
                  {locating ? 'Refreshing GPS...' : 'Refresh My Location'}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {locationMsg && (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    {locationMsg}
                  </p>
                )}

                <div className="relative">
                  <GoogleMapView
                    marker={
                      hasCoords
                        ? { lat: activeSession.latitude!, lng: activeSession.longitude! }
                        : null
                    }
                    markerTitle={activeSession.parking_location_name}
                    userLocation={userLocation}
                    showRoute={showRoute && hasCoords && Boolean(userLocation)}
                    heightClassName="h-80"
                  />

                  {/* Figma Screen 5: Floating Vehicle Summary Pill */}
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-iceblue-200 bg-iceblue-50/90 px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-800/70">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brandnavy-700 text-white dark:bg-electric-600">
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-brandnavy-700 dark:text-white">
                          Your Vehicle
                          {activeSession.slot_number ? ` • Slot ${activeSession.slot_number}` : ''}
                        </p>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                          {directMeters !== null
                            ? `~${formatDistance(directMeters)} away`
                            : activeSession.parking_zone || activeSession.floor_number || 'Saved spot'}
                        </p>
                      </div>
                    </div>
                    <Button size="sm" onClick={handleNavigateClick} disabled={locating}>
                      <Navigation className="h-3.5 w-3.5" />
                      Navigate
                    </Button>
                  </div>
                </div>

                {hasCoords && (
                  <a
                    href={buildGoogleMapsDirectionsLink(
                      activeSession.latitude!,
                      activeSession.longitude!,
                      userLocation?.lat,
                      userLocation?.lng
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-electric-200 bg-electric-50 px-4 py-2.5 text-sm font-semibold text-electric-700 transition hover:bg-electric-100 dark:border-blue-800/50 dark:bg-electric-600/20 dark:text-blue-300"
                  >
                    Open Google Maps Turn-by-Turn Navigation
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Indoor Directions + Saved Photo */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                  <Layers className="h-4 w-4 text-electric-600" />
                  Indoor Parking Directions
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Use these exact references inside basements and multi-level decks where GPS can
                  drift.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Floor', value: activeSession.floor_number || '—' },
                    { label: 'Zone', value: activeSession.parking_zone || '—' },
                    { label: 'Row', value: activeSession.row_number || '—' },
                    { label: 'Slot', value: activeSession.slot_number || '—' },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        {c.label}
                      </span>
                      <span className="mt-0.5 block text-sm font-bold text-slate-900 dark:text-white">
                        {c.value}
                      </span>
                    </div>
                  ))}
                </div>

                {activeSession.landmark && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-900 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-200">
                    <strong>Nearby Landmark:</strong> {activeSession.landmark}
                  </div>
                )}

                {indoorSteps.length > 0 && (
                  <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {indoorSteps.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-electric-600 text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {activeSession.notes && (
                  <p className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <strong>Notes:</strong> {activeSession.notes}
                  </p>
                )}
              </CardContent>
            </Card>

            {activeSession.photo_url && (
              <Card>
                <CardHeader>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Saved Parking Photograph
                  </h3>
                </CardHeader>
                <CardContent>
                  <img
                    src={activeSession.photo_url}
                    alt="Saved parking spot reference"
                    className="max-h-64 w-full rounded-xl object-cover"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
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
