import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Clock, MapPin, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

interface LotStatus {
  id: string;
  name: string;
  zoneCode: string;
  building: string;
  available: number;
  total: number;
  badgeColor: string;
  lat: number;
  lng: number;
}

const INITIAL_LOTS: LotStatus[] = [
  {
    id: 'student',
    name: 'Student Parking',
    zoneCode: 'Zone A',
    building: 'Academic Block 34 — Basement & Open Bay',
    available: 85,
    total: 120,
    badgeColor: 'bg-electric-600 text-white',
    lat: 31.2554,
    lng: 75.7049,
  },
  {
    id: 'staff',
    name: 'Staff Parking',
    zoneCode: 'Zone B',
    building: 'Faculty & Admin Central Deck',
    available: 42,
    total: 60,
    badgeColor: 'bg-purple-600 text-white',
    lat: 31.2562,
    lng: 75.7058,
  },
  {
    id: 'visitor',
    name: 'Visitor Parking',
    zoneCode: 'Zone C',
    building: 'Main Gate Visitor Plaza',
    available: 18,
    total: 40,
    badgeColor: 'bg-parkgreen-600 text-white',
    lat: 31.2518,
    lng: 75.7016,
  },
  {
    id: 'twowheeler',
    name: 'Two-Wheeler Shade Bay',
    zoneCode: 'Zone D',
    building: 'UniMall North Two-Wheeler Stand',
    available: 64,
    total: 90,
    badgeColor: 'bg-amber-600 text-white',
    lat: 31.2539,
    lng: 75.7032,
  },
];

export const AvailabilityPage: React.FC = () => {
  const [lots, setLots] = useState<LotStatus[]>(INITIAL_LOTS);
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    new Intl.DateTimeFormat('en-US', { timeStyle: 'short' }).format(new Date())
  );

  const handleRefreshDemo = () => {
    setLots((prev) =>
      prev.map((lot) => {
        const delta = Math.floor(Math.random() * 7) - 3;
        const nextAvail = Math.max(2, Math.min(lot.total, lot.available + delta));
        return { ...lot, available: nextAvail };
      })
    );
    setLastUpdated(
      new Intl.DateTimeFormat('en-US', { timeStyle: 'short' }).format(new Date())
    );
  };

  return (
    <DashboardLayout
      title="Parking Availability"
      subtitle="Overview of campus parking zones before you pull in."
      actions={
        <Button size="sm" variant="secondary" onClick={handleRefreshDemo}>
          <RefreshCw className="h-4 w-4" />
          Refresh Demo Feed
        </Button>
      }
    >
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          <span>
            <strong>Demo Capacity Feed:</strong> Simulated campus occupancy figures for prototype
            demonstration (P07 – INT335).
          </span>
          <Badge variant="amber">Demo Data</Badge>
        </div>

        <div className="space-y-3.5">
          {lots.map((lot) => {
            const pct = Math.round((lot.available / lot.total) * 100);
            return (
              <Card
                key={lot.id}
                className="border-iceblue-200 bg-iceblue-50/70 dark:border-slate-800 dark:bg-slate-900"
              >
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-extrabold shadow-xs ${lot.badgeColor}`}
                    >
                      P
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-extrabold text-brandnavy-700 dark:text-white">
                          {lot.name}
                        </h2>
                        <Badge variant="blue">{lot.zoneCode}</Badge>
                      </div>
                      <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-slate-100">
                        {lot.available} / {lot.total}{' '}
                        <span className="text-sm font-semibold text-parkgreen-600 dark:text-emerald-400">
                          (Available)
                        </span>
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {lot.building}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 sm:items-end">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white sm:w-36 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-parkgreen-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Link
                      to={`/save-parking?zone=${encodeURIComponent(lot.name)}&building=${encodeURIComponent(lot.building)}&lat=${lot.lat}&lng=${lot.lng}`}
                    >
                      <Button size="sm" className="w-full sm:w-auto">
                        Park Here
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Live Updates Card matching Figma Screen 6 */}
        <Card className="border-iceblue-200 bg-iceblue-50/70 dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brandnavy-700 shadow-xs dark:bg-slate-800 dark:text-blue-400">
                <BarChart3 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-brandnavy-700 dark:text-white">
                  Live Updates
                </p>
                <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="h-3 w-3" />
                  Last refreshed at {lastUpdated}
                </p>
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={handleRefreshDemo}>
              Update Now
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
