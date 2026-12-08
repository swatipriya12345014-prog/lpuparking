import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Compass, ExternalLink, Layers, MapPin } from 'lucide-react';
import { api } from '@/lib/api';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { GoogleMapView } from '@/components/maps/GoogleMapView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { buildGoogleMapsDirectionsLink, formatDateTime } from '@/lib/utils';
import type { ParkingSession } from '@/types/parking';

export const SharedParkingPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [shared, setShared] = useState<Partial<ParkingSession> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    api
      .getSharedParking(token)
      .then((res) => setShared(res.shared))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Shared parking link not found or expired.')
      )
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicNavbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {loading ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-slate-500">
              Loading shared parking location...
            </CardContent>
          </Card>
        ) : error || !shared ? (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Share Link Unavailable
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {error || 'This link may have expired or been revoked by the vehicle owner.'}
              </p>
              <Link to="/">
                <Button>Back to Home</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant="blue">Shared Parking Location</Badge>
                  <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {shared.parking_location_name}
                  </h1>
                  {shared.building_name && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {shared.building_name}
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Parked {formatDateTime(shared.parked_at)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: 'Floor', value: shared.floor_number || '—' },
                  { label: 'Zone', value: shared.parking_zone || '—' },
                  { label: 'Row', value: shared.row_number || '—' },
                  { label: 'Slot', value: shared.slot_number || '—' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <span className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400">
                      <Layers className="h-3 w-3" />
                      {c.label}
                    </span>
                    <span className="mt-1 block text-sm font-bold text-slate-900 dark:text-white">
                      {c.value}
                    </span>
                  </div>
                ))}
              </div>

              {shared.landmark && (
                <p className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/50">
                  <Compass className="h-4 w-4 text-electric-600" />
                  <span>
                    <strong>Landmark:</strong> {shared.landmark}
                  </span>
                </p>
              )}

              {shared.photo_url && (
                <img
                  src={shared.photo_url}
                  alt="Shared parking reference"
                  className="max-h-64 w-full rounded-2xl object-cover"
                />
              )}

              {shared.latitude != null && shared.longitude != null && (
                <div className="space-y-3">
                  <GoogleMapView
                    marker={{ lat: shared.latitude, lng: shared.longitude }}
                    markerTitle={shared.parking_location_name || 'Shared Vehicle'}
                    heightClassName="h-64"
                  />
                  <a
                    href={buildGoogleMapsDirectionsLink(shared.latitude, shared.longitude)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric-600 px-4 py-3 text-sm font-semibold text-white hover:bg-electric-700"
                  >
                    <MapPin className="h-4 w-4" />
                    Navigate in Google Maps
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};
