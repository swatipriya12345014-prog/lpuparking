import React from 'react';
import { Bell, Calendar, Compass, ExternalLink, Layers, MapPin, StickyNote } from 'lucide-react';
import { ModalDialog } from '@/components/ui/Dialog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GoogleMapView } from '@/components/maps/GoogleMapView';
import { buildGoogleMapsLink, formatDateTime, formatRelativeDuration } from '@/lib/utils';
import type { ParkingSession } from '@/types/parking';

export const ParkingDetailsDialog: React.FC<{
  session: ParkingSession | null;
  onClose: () => void;
}> = ({ session, onClose }) => {
  if (!session) return null;

  const hasCoords = session.latitude != null && session.longitude != null;

  return (
    <ModalDialog
      open={Boolean(session)}
      onClose={onClose}
      title={session.parking_location_name}
      subtitle={session.building_name || 'Saved parking details'}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={session.parking_status === 'active' ? 'green' : 'slate'}>
              {session.parking_status === 'active' ? 'Active Session' : 'Completed'}
            </Badge>
            <Badge variant="blue">{session.vehicle_type}</Badge>
            {session.vehicle_name && <Badge>{session.vehicle_name}</Badge>}
            {session.registration_number && <Badge>{session.registration_number}</Badge>}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateTime(session.parked_at)} (
            {formatRelativeDuration(session.parked_at, session.completed_at)})
          </span>
        </div>

        {/* Structured Indoor Slot Details */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Floor', value: session.floor_number || '—' },
            { label: 'Zone', value: session.parking_zone || '—' },
            { label: 'Row', value: session.row_number || '—' },
            { label: 'Slot', value: session.slot_number || '—' },
          ].map((cell) => (
            <div
              key={cell.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
            >
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400">
                <Layers className="h-3 w-3" />
                {cell.label}
              </span>
              <span className="mt-1 block text-sm font-bold text-slate-900 dark:text-white">
                {cell.value}
              </span>
            </div>
          ))}
        </div>

        {session.landmark && (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/40">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Nearby Landmark</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{session.landmark}</p>
            </div>
          </div>
        )}

        {session.notes && (
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/40">
            <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">Personal Notes</p>
              <p className="text-slate-700 dark:text-slate-200">{session.notes}</p>
            </div>
          </div>
        )}

        {session.reminder_at && (
          <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-200">
            <Bell className="h-4 w-4 text-electric-600" />
            Reminder scheduled for {formatDateTime(session.reminder_at)}
          </div>
        )}

        {session.photo_url && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase text-slate-400">
              Parking Photograph
            </p>
            <img
              src={session.photo_url}
              alt="Saved parking spot"
              className="max-h-64 w-full rounded-2xl border border-slate-200 object-cover dark:border-slate-800"
            />
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-parkgreen-600" />
              Google Maps Preview &amp; Coordinates
            </p>
            {hasCoords && (
              <a
                href={buildGoogleMapsLink(
                  session.latitude!,
                  session.longitude!,
                  session.parking_location_name
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <GoogleMapView
            marker={hasCoords ? { lat: session.latitude!, lng: session.longitude! } : null}
            markerTitle={session.parking_location_name}
            heightClassName="h-56"
          />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
};
