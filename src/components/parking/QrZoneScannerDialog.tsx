import React, { useState } from 'react';
import { QrCode } from 'lucide-react';
import { ModalDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface QrParkingZoneData {
  parking_location_name: string;
  building_name?: string;
  floor_number?: string;
  parking_zone?: string;
  row_number?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

const SAMPLE_QR_ZONES: Array<{ code: string; label: string; data: QrParkingZoneData }> = [
  {
    code: 'WDIP:BLK34:B1:ZONE-B:ROW-04',
    label: 'Campus Block 34 — Basement B1 (Zone B)',
    data: {
      parking_location_name: 'Campus Central Block 34 Parking',
      building_name: 'Academic Block 34 — Basement Deck',
      floor_number: 'B1',
      parking_zone: 'Zone B (Staff & Student)',
      row_number: 'Row 04',
      landmark: 'Near Pillar P12 & North Elevator',
      latitude: 31.2554,
      longitude: 75.7049,
    },
  },
  {
    code: 'WDIP:UNIMALL:G:2W-SHADE:ROW-02',
    label: 'UniMall North — Ground Two-Wheeler Bay',
    data: {
      parking_location_name: 'UniMall Open Two-Wheeler Bay',
      building_name: 'UniMall North Plaza',
      floor_number: 'Ground',
      parking_zone: 'Zone A (2W Shade)',
      row_number: 'Row 02',
      landmark: 'Next to Main Bookshop Entrance',
      latitude: 31.2539,
      longitude: 75.7032,
    },
  },
  {
    code: 'WDIP:ENG-EAST:L2:BLUE:ROW-06',
    label: 'Engineering Wing East — Level 2',
    data: {
      parking_location_name: 'Engineering Wing East Deck',
      building_name: 'Engineering Multi-Level Deck',
      floor_number: 'Level 2',
      parking_zone: 'Blue Wing',
      row_number: 'Row 06',
      landmark: 'Opposite Stairwell 3',
      latitude: 31.2572,
      longitude: 75.7078,
    },
  },
];

export const QrZoneScannerDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onApplyZone: (data: QrParkingZoneData) => void;
}> = ({ open, onClose, onApplyZone }) => {
  const [qrInput, setQrInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const parseAndApply = (raw: string) => {
    setError(null);
    const trimmed = raw.trim();
    const matchedPreset = SAMPLE_QR_ZONES.find(
      (z) => z.code.toLowerCase() === trimmed.toLowerCase()
    );
    if (matchedPreset) {
      onApplyZone(matchedPreset.data);
      onClose();
      return;
    }

    // Parse generic WDIP:LOCATION:FLOOR:ZONE:ROW format
    if (trimmed.toUpperCase().startsWith('WDIP:')) {
      const parts = trimmed.split(':');
      onApplyZone({
        parking_location_name: parts[1] || 'QR Scanned Parking Zone',
        floor_number: parts[2] || '',
        parking_zone: parts[3] || '',
        row_number: parts[4] || '',
      });
      onClose();
      return;
    }

    try {
      const parsed = JSON.parse(trimmed) as QrParkingZoneData;
      if (parsed.parking_location_name) {
        onApplyZone(parsed);
        onClose();
        return;
      }
    } catch {
      // Fall through to validation error
    }

    setError(
      'Unrecognized QR payload. Select a campus pillar QR tag below or enter WDIP:Location:Floor:Zone:Row.'
    );
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Scan Parking Zone QR Code"
      subtitle="Auto-fill building, floor, and zone from a pillar QR sign or enter manually."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
          <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
            <QrCode className="h-4 w-4 text-electric-600" />
            Campus Pillar QR Codes
          </div>
          <p className="mt-1">
            Tap any simulated pillar QR sign below, or paste a scanned QR string in{' '}
            <code className="font-mono">WDIP:Location:Floor:Zone:Row</code> format.
          </p>
        </div>

        <div className="space-y-2">
          {SAMPLE_QR_ZONES.map((preset) => (
            <button
              key={preset.code}
              type="button"
              onClick={() => {
                onApplyZone(preset.data);
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-electric-600 hover:bg-electric-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-electric-500"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {preset.label}
                </p>
                <p className="font-mono text-[11px] text-slate-500">{preset.code}</p>
              </div>
              <span className="text-xs font-semibold text-electric-600">Apply</span>
            </button>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
          <label
            htmlFor="manual-qr-input"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Manual QR Code Payload
          </label>
          <div className="flex gap-2">
            <Input
              id="manual-qr-input"
              placeholder="e.g. WDIP:Library Deck:B2:Zone C:Row 05"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
            />
            <Button onClick={() => parseAndApply(qrInput)}>Apply</Button>
          </div>
          {error && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
      </div>
    </ModalDialog>
  );
};
