import React from 'react';
import {
  Bike,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Edit3,
  Eye,
  MapPin,
  Share2,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { formatDateTime, formatRelativeDuration } from '@/lib/utils';
import type { ParkingSession } from '@/types/parking';

interface ParkingCardProps {
  session: ParkingSession;
  prominent?: boolean;
  onViewDetails: (session: ParkingSession) => void;
  onEdit?: (session: ParkingSession) => void;
  onDelete: (session: ParkingSession) => void;
  onShare?: (session: ParkingSession) => void;
  onComplete?: (session: ParkingSession) => void;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  session,
  prominent = false,
  onViewDetails,
  onEdit,
  onDelete,
  onShare,
  onComplete,
}) => {
  const isActive = session.parking_status === 'active';
  const VehicleIcon = session.vehicle_type === 'Two Wheeler' ? Bike : Car;

  return (
    <Card
      className={
        prominent
          ? 'border-electric-600/40 ring-1 ring-electric-600/15 dark:border-electric-500/40'
          : ''
      }
    >
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isActive
                  ? 'bg-parkgreen-50 text-parkgreen-600 dark:bg-parkgreen-600/20 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <VehicleIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {session.parking_location_name}
                </h3>
                <Badge variant={isActive ? 'green' : 'slate'}>
                  {isActive ? 'Active Parking' : 'Completed'}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {session.vehicle_type}
                {session.vehicle_name ? ` • ${session.vehicle_name}` : ''}
                {session.registration_number ? ` (${session.registration_number})` : ''}
              </p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-500 dark:text-slate-400">
            <p className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateTime(session.parked_at)}
            </p>
            <p className="mt-0.5 font-semibold text-slate-700 dark:text-slate-300">
              Duration: {formatRelativeDuration(session.parked_at, session.completed_at)}
            </p>
          </div>
        </div>

        {/* Floor / Zone / Row / Slot badges */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'Floor', value: session.floor_number },
            { label: 'Zone', value: session.parking_zone },
            { label: 'Row', value: session.row_number },
            { label: 'Slot', value: session.slot_number },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {item.label}
              </span>
              <span className="mt-0.5 block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                {item.value || '—'}
              </span>
            </div>
          ))}
        </div>

        {session.landmark && (
          <p className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Compass className="h-3.5 w-3.5 shrink-0 text-electric-600" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Landmark:</strong> {session.landmark}
            </span>
          </p>
        )}

        {session.photo_url && (
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <img
              src={session.photo_url}
              alt={`Parking spot at ${session.parking_location_name}`}
              className="h-40 w-full object-cover"
              loading="lazy"
            />
          </div>
        )}

        {session.latitude != null && session.longitude != null && (
          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-parkgreen-600" aria-hidden="true" />
            <span>
              GPS: {session.latitude.toFixed(5)}, {session.longitude.toFixed(5)}
            </span>
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Button size="sm" variant="secondary" onClick={() => onViewDetails(session)}>
            <Eye className="h-3.5 w-3.5" />
            View Details
          </Button>
          {onEdit && (
            <Button size="sm" variant="secondary" onClick={() => onEdit(session)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
          )}
          {isActive && onComplete && (
            <Button size="sm" variant="success" onClick={() => onComplete(session)}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              I Found My Vehicle
            </Button>
          )}
          {isActive && onShare && (
            <Button size="sm" variant="ghost" onClick={() => onShare(session)}>
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          )}
          <Button
            size="sm"
            variant="outlineDanger"
            onClick={() => onDelete(session)}
            className="ml-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
