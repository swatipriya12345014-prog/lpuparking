import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ParkingSession } from '@/types/parking';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatRelativeDuration(startIso: string, endIso?: string | null): string {
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : Date.now();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return '—';
  const totalMinutes = Math.max(1, Math.round((end - start) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function buildGoogleMapsLink(lat: number, lng: number, label?: string | null): string {
  const query = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  const url = new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api', '1');
  url.searchParams.set('query', label ? `${query}` : query);
  return url.toString();
}

export function buildGoogleMapsDirectionsLink(
  destLat: number,
  destLng: number,
  originLat?: number | null,
  originLng?: number | null
): string {
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('destination', `${destLat.toFixed(6)},${destLng.toFixed(6)}`);
  if (originLat != null && originLng != null) {
    url.searchParams.set('origin', `${originLat.toFixed(6)},${originLng.toFixed(6)}`);
  }
  url.searchParams.set('travelmode', 'walking');
  return url.toString();
}

export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function buildIndoorDirectionsSteps(session: Partial<ParkingSession>): string[] {
  const steps: string[] = [];
  if (session.building_name) {
    steps.push(`Head toward ${session.building_name} (${session.parking_location_name}).`);
  } else if (session.parking_location_name) {
    steps.push(`Enter ${session.parking_location_name}.`);
  }
  if (session.floor_number) {
    steps.push(`Take the stairs or elevator to Floor / Level: ${session.floor_number}.`);
  }
  if (session.parking_zone) {
    steps.push(`Follow signage for ${session.parking_zone}.`);
  }
  if (session.row_number || session.slot_number) {
    const parts = [
      session.row_number ? `Row ${session.row_number.replace(/^row\s*/i, '')}` : null,
      session.slot_number ? `Slot ${session.slot_number}` : null,
    ].filter(Boolean);
    steps.push(`Walk to ${parts.join(' → ')}.`);
  }
  if (session.landmark) {
    steps.push(`Look for your saved landmark: "${session.landmark}".`);
  }
  return steps;
}
