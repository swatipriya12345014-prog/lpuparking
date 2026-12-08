import React, { useMemo, useState } from 'react';
import { Calendar, Eye, History, MapPin, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ParkingDetailsDialog } from '@/components/parking/ParkingDetailsDialog';
import { DeleteConfirmDialog } from '@/components/parking/DeleteConfirmDialog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Input';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime, formatRelativeDuration } from '@/lib/utils';
import type { ParkingSession } from '@/types/parking';

export const HistoryPage: React.FC = () => {
  const { historySessions, deleteParking } = useParking();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [detailSession, setDetailSession] = useState<ParkingSession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ParkingSession | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    let list = [...historySessions];
    if (vehicleFilter !== 'all') {
      list = list.filter((s) => s.vehicle_type === vehicleFilter);
    }
    if (dateFilter) {
      list = list.filter((s) => s.parked_at.slice(0, 10) === dateFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((s) =>
        [
          s.parking_location_name,
          s.building_name,
          s.floor_number,
          s.parking_zone,
          s.slot_number,
          s.vehicle_name,
          s.registration_number,
        ]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => {
      const ta = new Date(a.parked_at).getTime();
      const tb = new Date(b.parked_at).getTime();
      return sortOrder === 'oldest' ? ta - tb : tb - ta;
    });
    return list;
  }, [historySessions, vehicleFilter, dateFilter, searchQuery, sortOrder]);

  const handleClearAllHistory = async () => {
    setDeleting(true);
    try {
      for (const item of historySessions) {
        await deleteParking(item.id);
      }
      showToast({ type: 'info', title: 'Parking history cleared' });
      setClearAllOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Parking History"
      subtitle="Completed parking sessions, durations, and saved location archives."
      actions={
        historySessions.length > 0 ? (
          <Button size="sm" variant="secondary" onClick={() => setClearAllOpen(true)}>
            <Trash2 className="h-4 w-4 text-red-600" />
            Clear History
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <Card>
          <CardContent>
            <search>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="search"
                    aria-label="Search parking history"
                    placeholder="Search history..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select
                  aria-label="Filter history by vehicle"
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value)}
                >
                  <option value="all">All Vehicles</option>
                  <option value="Four Wheeler">Four Wheeler</option>
                  <option value="Two Wheeler">Two Wheeler</option>
                  <option value="Other">Other</option>
                </Select>
                <Input
                  type="date"
                  aria-label="Filter history by date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
                <Select
                  aria-label="Sort history"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </Select>
              </form>
            </search>
          </CardContent>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<History className="h-7 w-7" />}
            title="No Completed Parking History"
            description={
              historySessions.length === 0
                ? 'When you click "I Found My Vehicle" on an active session, it moves here.'
                : 'No history records match your current search filters.'
            }
            action={
              historySessions.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setVehicleFilter('all');
                    setDateFilter('');
                  }}
                >
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((session) => (
              <Card
                key={session.id}
                className="border-iceblue-200 bg-iceblue-50/40 dark:border-slate-800 dark:bg-slate-900"
              >
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Figma Screen 7: Left Thumbnail */}
                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-2xl border border-iceblue-200 bg-iceblue-100 sm:w-28 dark:border-slate-700 dark:bg-slate-800">
                    {session.photo_url ? (
                      <img
                        src={session.photo_url}
                        alt={session.parking_location_name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-brandnavy-700 dark:text-blue-400">
                        <MapPin className="h-6 w-6" />
                        <span className="text-[11px] font-bold">
                          {session.slot_number || session.floor_number || 'Saved'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="truncate text-base font-extrabold text-brandnavy-700 dark:text-white">
                        {session.parking_location_name}
                      </h3>
                      <Badge variant="slate">
                        {formatRelativeDuration(session.parked_at, session.completed_at)}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {[session.parking_zone, session.row_number, session.slot_number]
                        .filter(Boolean)
                        .join(' • ') || session.vehicle_type}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateTime(session.parked_at)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setDetailSession(session)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        variant="outlineDanger"
                        onClick={() => setDeleteTarget(session)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ParkingDetailsDialog session={detailSession} onClose={() => setDetailSession(null)} />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        loading={deleting}
        description={`Delete "${deleteTarget?.parking_location_name}" from your parking history?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteParking(deleteTarget.id);
            showToast({ type: 'info', title: 'History entry deleted' });
            setDeleteTarget(null);
          } finally {
            setDeleting(false);
          }
        }}
      />

      <DeleteConfirmDialog
        open={clearAllOpen}
        title="Clear All Parking History?"
        confirmLabel="Clear History"
        loading={deleting}
        description={`This will permanently delete all ${historySessions.length} completed parking sessions from your history.`}
        onCancel={() => setClearAllOpen(false)}
        onConfirm={handleClearAllHistory}
      />
    </DashboardLayout>
  );
};
