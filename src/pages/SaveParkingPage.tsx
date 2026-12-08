import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Bike,
  Camera,
  Car,
  CheckCircle2,
  Compass,
  Crosshair,
  Edit3,
  Layers,
  MapPin,
  QrCode,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { GoogleMapView, type LatLngPoint } from '@/components/maps/GoogleMapView';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ModalDialog } from '@/components/ui/Dialog';
import { QrZoneScannerDialog, type QrParkingZoneData } from '@/components/parking/QrZoneScannerDialog';
import { EditParkingDialog } from '@/components/parking/EditParkingDialog';
import { DeleteConfirmDialog } from '@/components/parking/DeleteConfirmDialog';
import { ApiError } from '@/lib/api';
import { useParking } from '@/context/ParkingContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/lib/utils';
import type { ParkingSession, VehicleType } from '@/types/parking';

export const SaveParkingPage: React.FC = () => {
  const {
    vehicles,
    activeSession,
    saveParking,
    updateParking,
    deleteParking,
    uploadPhoto,
  } = useParking();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const defaultVehicle = vehicles.find((v) => v.is_default) || vehicles[0] || null;
  const paramZone = searchParams.get('zone') || '';
  const paramBuilding = searchParams.get('building') || '';
  const paramLat = searchParams.get('lat');
  const paramLng = searchParams.get('lng');

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(defaultVehicle?.id || 'custom');
  const [vehicleIconChoice, setVehicleIconChoice] = useState<'car' | 'bike' | 'scooter' | 'other'>(
    defaultVehicle?.vehicle_type === 'Two Wheeler' ? 'bike' : 'car'
  );
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    defaultVehicle?.vehicle_type || 'Four Wheeler'
  );
  const [vehicleName, setVehicleName] = useState(defaultVehicle?.vehicle_name || '');
  const [registrationNumber, setRegistrationNumber] = useState(
    defaultVehicle?.registration_number || ''
  );

  const [locationName, setLocationName] = useState(paramZone);
  const [buildingName, setBuildingName] = useState(paramBuilding);
  const [floorNumber, setFloorNumber] = useState('');
  const [parkingZone, setParkingZone] = useState(paramZone);
  const [rowNumber, setRowNumber] = useState('');
  const [slotNumber, setSlotNumber] = useState('');
  const [landmark, setLandmark] = useState('');
  const [notes, setNotes] = useState('');

  const [coords, setCoords] = useState<LatLngPoint | null>(
    paramLat && paramLng && !Number.isNaN(Number(paramLat)) && !Number.isNaN(Number(paramLng))
      ? { lat: Number(paramLat), lng: Number(paramLng) }
      : null
  );
  const [manualLat, setManualLat] = useState(paramLat || '');
  const [manualLng, setManualLng] = useState(paramLng || '');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [reminderMinutes, setReminderMinutes] = useState<string>('0');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(searchParams.get('qr') === '1');

  const [savedSession, setSavedSession] = useState<ParkingSession | null>(null);
  const [editingSaved, setEditingSaved] = useState<ParkingSession | null>(null);
  const [deletingSaved, setDeletingSaved] = useState(false);

  useEffect(() => {
    if (defaultVehicle && selectedVehicleId === 'custom' && !vehicleName && !registrationNumber) {
      setSelectedVehicleId(defaultVehicle.id);
      setVehicleType(defaultVehicle.vehicle_type);
      setVehicleName(defaultVehicle.vehicle_name || '');
      setRegistrationNumber(defaultVehicle.registration_number || '');
    }
  }, [defaultVehicle?.id]);

  const handleVehiclePresetChange = (id: string) => {
    setSelectedVehicleId(id);
    if (id === 'custom') return;
    const found = vehicles.find((v) => v.id === id);
    if (found) {
      setVehicleType(found.vehicle_type);
      setVehicleName(found.vehicle_name || '');
      setRegistrationNumber(found.registration_number || '');
    }
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(
        'Geolocation is not supported by this browser. Enter floor/zone/row/slot or pick a point on the map.'
      );
      return;
    }
    setGpsLoading(true);
    setGpsStatus('Detecting your current GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const picked = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setCoords(picked);
        setManualLat(String(picked.lat));
        setManualLng(String(picked.lng));
        setGpsStatus(
          `Location captured (±${Math.round(pos.coords.accuracy)} m accuracy). Note: indoor GPS may drift—verify floor & slot below.`
        );
        setGpsLoading(false);
      },
      (geoErr) => {
        setGpsLoading(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGpsStatus(
            'Location permission denied. No problem—click the map or use manual floor, zone, row, and slot fields.'
          );
        } else {
          setGpsStatus(
            'GPS signal unavailable right now. Use the map picker or manual floor/zone/slot details.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  };

  const handleMapSelect = (picked: LatLngPoint, placeLabel?: string) => {
    setCoords(picked);
    setManualLat(String(picked.lat));
    setManualLng(String(picked.lng));
    if (placeLabel && !locationName.trim()) {
      setLocationName(placeLabel);
    }
  };

  const handleManualCoordsApply = () => {
    const lat = Number(manualLat);
    const lng = Number(manualLng);
    if (
      !manualLat.trim() ||
      !manualLng.trim() ||
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      showToast({
        type: 'error',
        title: 'Invalid coordinates',
        description: 'Latitude must be between -90 and 90, and longitude between -180 and 180.',
      });
      return;
    }
    setCoords({ lat, lng });
    setGpsStatus('Manual coordinates applied to map.');
  };

  const handleQrApply = (qr: QrParkingZoneData) => {
    setLocationName(qr.parking_location_name);
    if (qr.building_name) setBuildingName(qr.building_name);
    if (qr.floor_number) setFloorNumber(qr.floor_number);
    if (qr.parking_zone) setParkingZone(qr.parking_zone);
    if (qr.row_number) setRowNumber(qr.row_number);
    if (qr.landmark) setLandmark(qr.landmark);
    if (qr.latitude && qr.longitude) {
      setCoords({ lat: qr.latitude, lng: qr.longitude });
      setManualLat(String(qr.latitude));
      setManualLng(String(qr.longitude));
    }
    showToast({
      type: 'success',
      title: 'QR Zone Applied',
      description: `Loaded ${qr.parking_location_name}`,
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast({
        type: 'error',
        title: 'File too large',
        description: 'Please choose an image smaller than 5 MB.',
      });
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const submitParking = async (completeExistingActive = false) => {
    setError(null);
    if (!locationName.trim()) {
      setError('Please enter a parking location name (e.g. Block 34 Parking).');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedPhotoUrl: string | null = null;
      if (photoFile) {
        uploadedPhotoUrl = await uploadPhoto(photoFile);
      }

      const mins = Number(reminderMinutes);
      const reminderAt =
        mins > 0 ? new Date(Date.now() + mins * 60 * 1000).toISOString() : null;

      const created = await saveParking({
        vehicle_id: selectedVehicleId !== 'custom' ? selectedVehicleId : null,
        vehicle_type: vehicleType,
        vehicle_name: vehicleName || null,
        registration_number: registrationNumber || null,
        parking_location_name: locationName.trim(),
        building_name: buildingName || null,
        floor_number: floorNumber || null,
        parking_zone: parkingZone || null,
        row_number: rowNumber || null,
        slot_number: slotNumber || null,
        landmark: landmark || null,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        photo_url: uploadedPhotoUrl,
        notes: notes || null,
        reminder_at: reminderAt,
        parked_at: new Date().toISOString(),
        complete_existing_active: completeExistingActive,
      });

      setConflictOpen(false);
      setSavedSession(created);
      showToast({
        type: 'success',
        title: 'Parking Saved!',
        description: 'Your parking location has been saved.',
      });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'ACTIVE_SESSION_EXISTS') {
        setConflictOpen(true);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Unable to save parking location.';
      setError(msg);
      showToast({ type: 'error', title: 'Save failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitParking(false);
  };

  // Success confirmation screen after saving
  if (savedSession) {
    return (
      <DashboardLayout
        title="Parking Saved"
        subtitle="Your vehicle location is safely recorded."
      >
        <div className="mx-auto max-w-3xl space-y-6">
          <Card className="border-parkgreen-600/30 bg-white dark:bg-slate-900">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-parkgreen-500 text-white shadow-md">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold text-brandnavy-700 dark:text-white">
                  Location Saved!
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Your parking location has been saved! ({formatDateTime(savedSession.parked_at)})
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {savedSession.parking_location_name}
                    </h3>
                    {savedSession.building_name && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {savedSession.building_name}
                      </p>
                    )}
                  </div>
                  <Badge variant="blue">
                    {savedSession.vehicle_type}
                    {savedSession.vehicle_name ? ` • ${savedSession.vehicle_name}` : ''}
                  </Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    { label: 'Floor', value: savedSession.floor_number || '—' },
                    { label: 'Zone', value: savedSession.parking_zone || '—' },
                    { label: 'Row', value: savedSession.row_number || '—' },
                    { label: 'Slot', value: savedSession.slot_number || '—' },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        {c.label}
                      </span>
                      <span className="block text-sm font-bold text-slate-900 dark:text-white">
                        {c.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <GoogleMapView
                marker={
                  savedSession.latitude != null && savedSession.longitude != null
                    ? { lat: savedSession.latitude, lng: savedSession.longitude }
                    : null
                }
                markerTitle={savedSession.parking_location_name}
                heightClassName="h-56"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setEditingSaved(savedSession)}>
                    <Edit3 className="h-4 w-4" />
                    Edit Record
                  </Button>
                  <Button variant="outlineDanger" onClick={() => setDeletingSaved(true)}>
                    <Trash2 className="h-4 w-4" />
                    Delete Record
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to="/find-vehicle">
                    <Button>
                      <Compass className="h-4 w-4" />
                      View Location
                    </Button>
                  </Link>
                  <Link to="/dashboard">
                    <Button variant="secondary">Back to Dashboard</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <EditParkingDialog
          session={editingSaved}
          onClose={() => setEditingSaved(null)}
          onSave={async (id, patch) => {
            const updated = await updateParking(id, patch);
            setSavedSession(updated);
            showToast({ type: 'success', title: 'Updated', description: 'Parking details saved.' });
          }}
        />

        <DeleteConfirmDialog
          open={deletingSaved}
          description="Delete this newly saved parking record? This cannot be undone."
          onCancel={() => setDeletingSaved(false)}
          onConfirm={async () => {
            await deleteParking(savedSession.id);
            setDeletingSaved(false);
            setSavedSession(null);
            showToast({ type: 'info', title: 'Record deleted' });
            navigate('/dashboard');
          }}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Save Parking Location"
      subtitle="Record GPS coordinates, indoor floor/slot details, and an optional photo."
      actions={
        <Button size="sm" variant="secondary" onClick={() => setQrOpen(true)}>
          <QrCode className="h-4 w-4" />
          Scan Zone QR
        </Button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Vehicle + Parking Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Vehicle Information */}
            <Card>
              <CardHeader>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1. Vehicle Information
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Figma Screen 3: Select Vehicle Type visual icon row */}
                <div>
                  <span className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Select Vehicle Type
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { id: 'car' as const, label: 'Car', type: 'Four Wheeler' as VehicleType, icon: Car },
                      { id: 'bike' as const, label: 'Bike', type: 'Two Wheeler' as VehicleType, icon: Bike },
                      { id: 'scooter' as const, label: 'Scooter', type: 'Two Wheeler' as VehicleType, icon: Sparkles },
                      { id: 'other' as const, label: 'Other', type: 'Other' as VehicleType, icon: Compass },
                    ].map((tile) => {
                      const Icon = tile.icon;
                      const selected = vehicleIconChoice === tile.id;
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setVehicleIconChoice(tile.id);
                            setVehicleType(tile.type);
                          }}
                          className={`flex flex-col items-center justify-center gap-1 rounded-2xl border py-3 text-xs font-bold transition ${
                            selected
                              ? 'border-brandnavy-700 bg-brandnavy-700 text-white shadow-sm dark:border-electric-500 dark:bg-electric-600'
                              : 'border-iceblue-200 bg-iceblue-50/80 text-brandnavy-700 hover:bg-iceblue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                          <span>{tile.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {vehicles.length > 0 && (
                  <div>
                    <label
                      htmlFor="saved-vehicle-select"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Quick-select saved vehicle
                    </label>
                    <Select
                      id="saved-vehicle-select"
                      value={selectedVehicleId}
                      onChange={(e) => handleVehiclePresetChange(e.target.value)}
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.vehicle_name || v.vehicle_type}
                          {v.registration_number ? ` (${v.registration_number})` : ''}
                        </option>
                      ))}
                      <option value="custom">Other / Enter manually</option>
                    </Select>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="vehicle-type"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Vehicle type *
                    </label>
                    <Select
                      id="vehicle-type"
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                    >
                      <option value="Four Wheeler">Four Wheeler</option>
                      <option value="Two Wheeler">Two Wheeler</option>
                      <option value="Other">Other</option>
                    </Select>
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Vehicle name (optional)
                    </label>
                    <Input
                      id="vehicle-name"
                      placeholder="e.g. Honda City / Activa"
                      value={vehicleName}
                      onChange={(e) => setVehicleName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vehicle-reg"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Registration no. (optional)
                    </label>
                    <Input
                      id="vehicle-reg"
                      placeholder="e.g. PB-08-EQ-4291"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Parking Information */}
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    2. Parking &amp; Indoor Slot Details
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Works even without GPS—record floor, zone, row, and slot.
                  </p>
                </div>
                <Badge variant="blue">
                  <Layers className="h-3 w-3" />
                  Indoor Ready
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="parking-loc-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Parking location name *
                    </label>
                    <Input
                      id="parking-loc-name"
                      required
                      placeholder="e.g. Block 34 Central Parking"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="building-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Building / Parking area
                    </label>
                    <Input
                      id="building-name"
                      placeholder="e.g. Academic Block 34 Basement"
                      value={buildingName}
                      onChange={(e) => setBuildingName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label
                      htmlFor="floor-number"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Floor number
                    </label>
                    <Input
                      id="floor-number"
                      placeholder="e.g. B1, L2"
                      value={floorNumber}
                      onChange={(e) => setFloorNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="parking-zone"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Parking zone
                    </label>
                    <Input
                      id="parking-zone"
                      placeholder="e.g. Zone B"
                      value={parkingZone}
                      onChange={(e) => setParkingZone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="row-number"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Row number
                    </label>
                    <Input
                      id="row-number"
                      placeholder="e.g. Row 04"
                      value={rowNumber}
                      onChange={(e) => setRowNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="slot-number"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Slot number
                    </label>
                    <Input
                      id="slot-number"
                      placeholder="e.g. B1-42"
                      value={slotNumber}
                      onChange={(e) => setSlotNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="nearby-landmark"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Nearby landmark
                  </label>
                  <Input
                    id="nearby-landmark"
                    placeholder="e.g. Near Pillar P12 & North Elevator Lobby"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Photo, Notes, Reminder */}
            <Card>
              <CardHeader>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  3. Photo Reminder, Notes &amp; Alert
                </h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label
                    htmlFor="parking-photo"
                    className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Upload parking photograph (pillar, slot, or surroundings)
                  </label>
                  <label
                    htmlFor="parking-photo"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-electric-600 hover:bg-electric-50/30 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Parking preview"
                        className="max-h-48 rounded-xl object-cover"
                      />
                    ) : (
                      <>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600 dark:bg-electric-600/20">
                          <Camera className="h-5 w-5" />
                        </div>
                        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                          Tap to upload or capture parking photo
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          JPG, PNG, or WebP up to 5 MB
                        </p>
                      </>
                    )}
                    <input
                      id="parking-photo"
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="parking-notes"
                      className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Personal notes
                    </label>
                    <Textarea
                      id="parking-notes"
                      placeholder="e.g. Exit stairs 20m left, parking ticket in glovebox"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="parking-reminder"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                    >
                      <Bell className="h-3.5 w-3.5 text-electric-600" />
                      Parking reminder timer (optional)
                    </label>
                    <Select
                      id="parking-reminder"
                      value={reminderMinutes}
                      onChange={(e) => setReminderMinutes(e.target.value)}
                    >
                      <option value="0">No reminder</option>
                      <option value="15">In 15 minutes</option>
                      <option value="30">In 30 minutes</option>
                      <option value="60">In 1 hour</option>
                      <option value="120">In 2 hours</option>
                      <option value="240">In 4 hours</option>
                    </Select>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Date and time ({formatDateTime(new Date().toISOString())}) are recorded
                      automatically upon saving.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Interactive Google Map + GPS Controls */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    4. GPS &amp; Map Location (Optional)
                  </h2>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleDetectGps}
                    disabled={gpsLoading}
                  >
                    <Crosshair className="h-4 w-4 text-electric-600" />
                    {gpsLoading ? 'Locating...' : 'Use Current GPS'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {gpsStatus && (
                  <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
                    {gpsStatus}
                  </p>
                )}

                <GoogleMapView
                  marker={coords}
                  markerTitle={locationName || 'Selected Parking Spot'}
                  interactive
                  enableSearch
                  onLocationSelect={handleMapSelect}
                  heightClassName="h-72"
                />

                <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Manual Coordinate Fallback
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      aria-label="Manual latitude"
                      placeholder="Latitude (e.g. 31.2554)"
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                    />
                    <Input
                      aria-label="Manual longitude"
                      placeholder="Longitude (e.g. 75.7049)"
                      value={manualLng}
                      onChange={(e) => setManualLng(e.target.value)}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <Button size="sm" variant="ghost" onClick={handleManualCoordsApply}>
                      <MapPin className="h-3.5 w-3.5" />
                      Apply Coordinates
                    </Button>
                    {coords && (
                      <button
                        type="button"
                        onClick={() => {
                          setCoords(null);
                          setManualLat('');
                          setManualLng('');
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-red-600"
                      >
                        Clear Pin
                      </button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Actions */}
            <Card>
              <CardContent className="space-y-3">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  <UploadCloud className="h-5 w-5" />
                  {submitting ? 'Saving Parking Location...' : 'Save Parking Location'}
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => navigate('/dashboard')}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>

      <QrZoneScannerDialog
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onApplyZone={handleQrApply}
      />

      <ModalDialog
        open={conflictOpen}
        onClose={() => setConflictOpen(false)}
        title="Active Parking Session Already Exists"
        subtitle="Only one active parking session can be tracked at a time."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You currently have an active parking session at{' '}
            <strong>{activeSession?.parking_location_name}</strong>. Would you like to mark it as
            completed (move it to Parking History) and save this new location?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConflictOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitParking(true)} disabled={submitting}>
              Complete Previous &amp; Save New
            </Button>
          </div>
        </div>
      </ModalDialog>
    </DashboardLayout>
  );
};
