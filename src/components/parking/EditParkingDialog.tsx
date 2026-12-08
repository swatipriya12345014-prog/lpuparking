import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import type { ParkingSession, SaveParkingPayload, VehicleType } from '@/types/parking';

export const EditParkingDialog: React.FC<{
  session: ParkingSession | null;
  onClose: () => void;
  onSave: (id: string, patch: Partial<SaveParkingPayload>) => Promise<void>;
}> = ({ session, onClose, onSave }) => {
  const [form, setForm] = useState({
    vehicle_type: 'Four Wheeler' as VehicleType,
    vehicle_name: '',
    registration_number: '',
    parking_location_name: '',
    building_name: '',
    floor_number: '',
    parking_zone: '',
    row_number: '',
    slot_number: '',
    landmark: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    setForm({
      vehicle_type: session.vehicle_type,
      vehicle_name: session.vehicle_name || '',
      registration_number: session.registration_number || '',
      parking_location_name: session.parking_location_name || '',
      building_name: session.building_name || '',
      floor_number: session.floor_number || '',
      parking_zone: session.parking_zone || '',
      row_number: session.row_number || '',
      slot_number: session.slot_number || '',
      landmark: session.landmark || '',
      notes: session.notes || '',
    });
    setError(null);
  }, [session]);

  if (!session) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.parking_location_name.trim()) {
      setError('Parking location name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(session.id, form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update parking record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(session)}
      onClose={onClose}
      title="Edit Parking Details"
      subtitle="Update floor, zone, row, slot, or notes."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-loc" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Parking Location Name *
            </label>
            <Input
              id="edit-loc"
              required
              value={form.parking_location_name}
              onChange={(e) => setForm({ ...form, parking_location_name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="edit-bldg" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Building / Parking Area
            </label>
            <Input
              id="edit-bldg"
              value={form.building_name}
              onChange={(e) => setForm({ ...form, building_name: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="edit-floor" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Floor
            </label>
            <Input
              id="edit-floor"
              value={form.floor_number}
              onChange={(e) => setForm({ ...form, floor_number: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="edit-zone" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Zone
            </label>
            <Input
              id="edit-zone"
              value={form.parking_zone}
              onChange={(e) => setForm({ ...form, parking_zone: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="edit-row" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Row
            </label>
            <Input
              id="edit-row"
              value={form.row_number}
              onChange={(e) => setForm({ ...form, row_number: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="edit-slot" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Slot
            </label>
            <Input
              id="edit-slot"
              value={form.slot_number}
              onChange={(e) => setForm({ ...form, slot_number: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="edit-vtype" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Vehicle Type
            </label>
            <Select
              id="edit-vtype"
              value={form.vehicle_type}
              onChange={(e) => setForm({ ...form, vehicle_type: e.target.value as VehicleType })}
            >
              <option value="Four Wheeler">Four Wheeler</option>
              <option value="Two Wheeler">Two Wheeler</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <div>
            <label htmlFor="edit-vname" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Vehicle Name
            </label>
            <Input
              id="edit-vname"
              value={form.vehicle_name}
              onChange={(e) => setForm({ ...form, vehicle_name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="edit-vreg" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Registration No.
            </label>
            <Input
              id="edit-vreg"
              value={form.registration_number}
              onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label htmlFor="edit-landmark" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Nearby Landmark
          </label>
          <Input
            id="edit-landmark"
            value={form.landmark}
            onChange={(e) => setForm({ ...form, landmark: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="edit-notes" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Personal Notes
          </label>
          <Textarea
            id="edit-notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
};
