import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkCheck, PlusCircle, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ParkingCard } from '@/components/parking/ParkingCard';
import { ParkingDetailsDialog } from '@/components/parking/ParkingDetailsDialog';
import { EditParkingDialog } from '@/components/parking/EditParkingDialog';
import { DeleteConfirmDialog } from '@/components/parking/DeleteConfirmDialog';
import { ShareParkingDialog } from '@/components/parking/ShareParkingDialog';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input, Select } from '@/components/ui/Input';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import type { ParkingSession } from '@/types/parking';

export const MyParkingPage: React.FC = () => {
  const {
    sessions,
    activeSession,
    updateParking,
    completeParking,
    deleteParking,
    createShareLink,
    revokeShareLink,
  } = useParking();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [detailSession, setDetailSession] = useState<ParkingSession | null>(null);
  const [editSession, setEditSession] = useState<ParkingSession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ParkingSession | null>(null);
  const [shareTarget, setShareTarget] = useState<ParkingSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredSessions = useMemo(() => {
    let list = [...sessions];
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
          s.row_number,
          s.slot_number,
          s.landmark,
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
  }, [sessions, vehicleFilter, dateFilter, searchQuery, sortOrder]);

  const otherSessions = filteredSessions.filter((s) => s.id !== activeSession?.id);

  return (
    <DashboardLayout
      title="My Parking"
      subtitle="View, search, edit, or manage all your saved parking sessions."
      actions={
        <Link to="/save-parking">
          <Button size="sm">
            <PlusCircle className="h-4 w-4" />
            Save Parking
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Prominent Active Session */}
        {activeSession && (
          <section aria-labelledby="active-parking-heading" className="space-y-3">
            <h2
              id="active-parking-heading"
              className="text-sm font-bold uppercase tracking-wide text-parkgreen-700 dark:text-emerald-400"
            >
              Current Active Parking Session
            </h2>
            <ParkingCard
              session={activeSession}
              prominent
              onViewDetails={setDetailSession}
              onEdit={setEditSession}
              onDelete={setDeleteTarget}
              onShare={setShareTarget}
              onComplete={async (s) => {
                await completeParking(s.id);
                showToast({
                  type: 'success',
                  title: 'Vehicle marked as found!',
                  description: 'Moved to Parking History.',
                });
              }}
            />
          </section>
        )}

        {/* Search & Filters */}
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
                    aria-label="Search parking sessions"
                    placeholder="Search location, slot, zone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select
                  aria-label="Filter by vehicle type"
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
                  aria-label="Filter by parking date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
                <Select
                  aria-label="Sort sessions"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                </Select>
              </form>
            </search>
          </CardContent>
        </Card>

        {/* Session Cards */}
        {filteredSessions.length === 0 ? (
          <EmptyState
            icon={<BookmarkCheck className="h-7 w-7" />}
            title="No Parking Sessions Match"
            description={
              sessions.length === 0
                ? 'You have not saved any parking locations yet.'
                : 'Try adjusting your search query or filters.'
            }
            action={
              sessions.length === 0 ? (
                <Link to="/save-parking">
                  <Button>Save My Parking</Button>
                </Link>
              ) : (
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
            {(activeSession ? otherSessions : filteredSessions).map((session) => (
              <ParkingCard
                key={session.id}
                session={session}
                onViewDetails={setDetailSession}
                onEdit={setEditSession}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <ParkingDetailsDialog session={detailSession} onClose={() => setDetailSession(null)} />

      <EditParkingDialog
        session={editSession}
        onClose={() => setEditSession(null)}
        onSave={async (id, patch) => {
          await updateParking(id, patch);
          showToast({ type: 'success', title: 'Parking session updated!' });
        }}
      />

      <ShareParkingDialog
        session={shareTarget}
        onClose={() => setShareTarget(null)}
        onCreateShare={createShareLink}
        onRevokeShare={revokeShareLink}
      />

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        loading={deleting}
        description={`Are you sure you want to delete "${deleteTarget?.parking_location_name}"? This action cannot be undone.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setDeleting(true);
          try {
            await deleteParking(deleteTarget.id);
            showToast({ type: 'info', title: 'Parking session deleted' });
            setDeleteTarget(null);
          } finally {
            setDeleting(false);
          }
        }}
      />
    </DashboardLayout>
  );
};
