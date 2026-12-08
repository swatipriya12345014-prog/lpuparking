import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  ExternalLink,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import { isGoogleMapsConfigured, loadGoogleMaps } from '@/lib/googleMaps';
import {
  buildGoogleMapsDirectionsLink,
  buildGoogleMapsLink,
  calculateDistanceMeters,
  cn,
  formatDistance,
} from '@/lib/utils';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

interface GoogleMapViewProps {
  /** Primary parking marker coordinates */
  marker?: LatLngPoint | null;
  markerTitle?: string;
  /** Optional user current GPS coordinates (e.g. Find My Vehicle) */
  userLocation?: LatLngPoint | null;
  /** Render walking route between userLocation and marker */
  showRoute?: boolean;
  /** Allow clicking map to place/move marker */
  interactive?: boolean;
  /** Enable Google Places facility search input */
  enableSearch?: boolean;
  /** Callback when user clicks map or selects a Places search result */
  onLocationSelect?: (coords: LatLngPoint, placeLabel?: string) => void;
  /** Height Tailwind class */
  heightClassName?: string;
  className?: string;
  /** Show Open in Google Maps action button */
  showExternalLink?: boolean;
}

const DEFAULT_CENTER: LatLngPoint = { lat: 31.2554, lng: 75.7049 };

const CAMPUS_PRESETS: Array<{ label: string; coords: LatLngPoint }> = [
  { label: 'Central Block 34 Parking', coords: { lat: 31.2554, lng: 75.7049 } },
  { label: 'UniMall North Plaza', coords: { lat: 31.2539, lng: 75.7032 } },
  { label: 'Main Gate Visitor Lot', coords: { lat: 31.2518, lng: 75.7016 } },
  { label: 'Engineering Wing East Deck', coords: { lat: 31.2572, lng: 75.7078 } },
];

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  marker,
  markerTitle = 'Parked Vehicle',
  userLocation,
  showRoute = false,
  interactive = false,
  enableSearch = false,
  onLocationSelect,
  heightClassName = 'h-72',
  className,
  showExternalLink = true,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const parkingMarkerRef = useRef<google.maps.Marker | null>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const fallbackPolylineRef = useRef<google.maps.Polyline | null>(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  onLocationSelectRef.current = onLocationSelect;

  const [status, setStatus] = useState<'loading' | 'ready' | 'unconfigured' | 'error'>(
    isGoogleMapsConfigured ? 'loading' : 'unconfigured'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distance?: string; duration?: string } | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [fallbackSearch, setFallbackSearch] = useState('');

  const center = marker || userLocation || DEFAULT_CENTER;

  useEffect(() => {
    if (!isGoogleMapsConfigured) {
      setStatus('unconfigured');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setErrorMessage(null);

    loadGoogleMaps()
      .then((g) => {
        if (cancelled || !mapContainerRef.current) return;

        const map = new g.maps.Map(mapContainerRef.current, {
          center,
          zoom: 17,
          mapTypeId: 'roadmap',
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
        });
        mapInstanceRef.current = map;
        infoWindowRef.current = new g.maps.InfoWindow();

        if (interactive) {
          map.addListener('click', (e: google.maps.MapMouseEvent) => {
            if (!e.latLng || !onLocationSelectRef.current) return;
            const picked = {
              lat: Number(e.latLng.lat().toFixed(6)),
              lng: Number(e.latLng.lng().toFixed(6)),
            };
            if (g.maps.Geocoder) {
              const geocoder = new g.maps.Geocoder();
              geocoder.geocode({ location: picked }, (results, geocodeStatus) => {
                if (geocodeStatus === 'OK' && results?.[0]) {
                  onLocationSelectRef.current?.(picked, results[0].formatted_address);
                } else {
                  onLocationSelectRef.current?.(picked);
                }
              });
            } else {
              onLocationSelectRef.current(picked);
            }
          });
        }

        if (enableSearch && searchInputRef.current && g.maps.places?.Autocomplete) {
          const autocomplete = new g.maps.places.Autocomplete(searchInputRef.current, {
            fields: ['geometry', 'name', 'formatted_address'],
          });
          autocomplete.bindTo('bounds', map);
          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            const loc = place.geometry?.location;
            if (!loc) return;
            const picked = {
              lat: Number(loc.lat().toFixed(6)),
              lng: Number(loc.lng().toFixed(6)),
            };
            map.panTo(picked);
            map.setZoom(18);
            const label = place.name || place.formatted_address || '';
            setSearchQuery(label);
            onLocationSelectRef.current?.(picked, label);
          });
        }

        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus('error');
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to initialize Google Maps.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleMapType = () => {
    const next = mapType === 'roadmap' ? 'hybrid' : 'roadmap';
    setMapType(next);
    mapInstanceRef.current?.setMapTypeId(next);
  };

  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (marker) {
      map.panTo(marker);
      map.setZoom(17);
    } else if (userLocation) {
      map.panTo(userLocation);
      map.setZoom(17);
    }
  };

  const handleFacilitySearch = () => {
    const query = searchQuery.trim();
    const g = typeof window !== 'undefined' ? window.google : undefined;
    const map = mapInstanceRef.current;
    if (!query || !g?.maps || !map) return;

    setSearchError(null);
    setSearching(true);

    if (g.maps.Geocoder) {
      const geocoder = new g.maps.Geocoder();
      geocoder.geocode({ address: query }, (results, geocodeStatus) => {
        setSearching(false);
        if (geocodeStatus === 'OK' && results?.[0]?.geometry?.location) {
          const loc = results[0].geometry.location;
          const picked = {
            lat: Number(loc.lat().toFixed(6)),
            lng: Number(loc.lng().toFixed(6)),
          };
          map.panTo(picked);
          map.setZoom(17);
          onLocationSelectRef.current?.(picked, results[0].formatted_address || query);
        } else {
          setSearchError('No matching location found. Try selecting a suggestion or clicking the map.');
        }
      });
    } else {
      setSearching(false);
    }
  };

  // Update markers and route when coordinates change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const g = typeof window !== 'undefined' ? window.google : undefined;
    if (status !== 'ready' || !map || !g?.maps) return;

    if (marker) {
      if (!parkingMarkerRef.current) {
        parkingMarkerRef.current = new g.maps.Marker({
          position: marker,
          map,
          title: markerTitle,
          animation: g.maps.Animation.DROP,
          icon: {
            path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
            fillColor: '#16A34A',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 1.8,
            scale: 1.7,
            anchor: new g.maps.Point(12, 22),
          },
        });
        parkingMarkerRef.current.addListener('click', () => {
          if (infoWindowRef.current && parkingMarkerRef.current) {
            infoWindowRef.current.setContent(
              `<div style="font-family:Inter,sans-serif;padding:2px 4px;color:#0f172a;">
                <strong style="font-size:13px;">${markerTitle}</strong><br/>
                <span style="font-size:11px;color:#475569;">${marker.lat.toFixed(5)}, ${marker.lng.toFixed(5)}</span>
              </div>`
            );
            infoWindowRef.current.open(map, parkingMarkerRef.current);
          }
        });
      } else {
        parkingMarkerRef.current.setPosition(marker);
        parkingMarkerRef.current.setTitle(markerTitle);
        parkingMarkerRef.current.setMap(map);
      }
      if (!showRoute || !userLocation) {
        map.panTo(marker);
      }
    } else if (parkingMarkerRef.current) {
      parkingMarkerRef.current.setMap(null);
    }

    if (userLocation) {
      if (!userMarkerRef.current) {
        userMarkerRef.current = new g.maps.Marker({
          position: userLocation,
          map,
          title: 'Your Current Location',
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#2563EB',
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2.5,
          },
        });
      } else {
        userMarkerRef.current.setPosition(userLocation);
        userMarkerRef.current.setMap(map);
      }
    } else if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
    }

    // Clear previous polyline
    if (fallbackPolylineRef.current) {
      fallbackPolylineRef.current.setMap(null);
      fallbackPolylineRef.current = null;
    }

    if (showRoute && marker && userLocation) {
      setRouteError(null);
      if (!directionsRendererRef.current) {
        directionsRendererRef.current = new g.maps.DirectionsRenderer({
          map,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: '#2563EB',
            strokeWeight: 5,
            strokeOpacity: 0.85,
          },
        });
      }
      const service = new g.maps.DirectionsService();
      service.route(
        {
          origin: userLocation,
          destination: marker,
          travelMode: g.maps.TravelMode.WALKING,
        },
        (result, dirStatus) => {
          if (dirStatus === g.maps.DirectionsStatus.OK && result) {
            directionsRendererRef.current?.setDirections(result);
            const leg = result.routes[0]?.legs[0];
            setRouteInfo({
              distance: leg?.distance?.text,
              duration: leg?.duration?.text,
            });
          } else {
            // Draw a clean direct walking line on the Google Map when Directions API is disabled/restricted
            directionsRendererRef.current?.setMap(null);
            directionsRendererRef.current = null;
            fallbackPolylineRef.current = new g.maps.Polyline({
              path: [userLocation, marker],
              geodesic: true,
              strokeColor: '#2563EB',
              strokeOpacity: 0.85,
              strokeWeight: 4,
              map,
            });
            const meters = calculateDistanceMeters(
              userLocation.lat,
              userLocation.lng,
              marker.lat,
              marker.lng
            );
            const mins = Math.max(1, Math.round(meters / 75));
            setRouteInfo({
              distance: `${formatDistance(meters)} direct`,
              duration: `${mins} min`,
            });
            setRouteError(
              'Showing direct path on Google Maps. Use "Open Turn-by-Turn in Google Maps" for street-by-street navigation.'
            );
            const bounds = new g.maps.LatLngBounds();
            bounds.extend(userLocation);
            bounds.extend(marker);
            map.fitBounds(bounds, 48);
          }
        }
      );
    } else if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
      directionsRendererRef.current = null;
      setRouteInfo(null);
    }
  }, [status, marker?.lat, marker?.lng, markerTitle, userLocation?.lat, userLocation?.lng, showRoute]);

  const handleFallbackCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onLocationSelect) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = 0.5 - (e.clientY - rect.top) / rect.height;
    const base = marker || DEFAULT_CENTER;
    const newCoords = {
      lat: Number((base.lat + relY * 0.008).toFixed(6)),
      lng: Number((base.lng + relX * 0.01).toFixed(6)),
    };
    onLocationSelect(newCoords);
  };

  const filteredPresets = fallbackSearch.trim()
    ? CAMPUS_PRESETS.filter((p) =>
        p.label.toLowerCase().includes(fallbackSearch.trim().toLowerCase())
      )
    : CAMPUS_PRESETS;

  return (
    <div className={cn('space-y-2.5', className)}>
      {enableSearch && status === 'ready' && (
        <div className="space-y-1.5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleFacilitySearch();
                  }
                }}
                aria-label="Search parking facility on Google Maps"
                placeholder="Search parking facility, campus building, or mall..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition focus:border-electric-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={handleFacilitySearch}
              disabled={searching}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {searching ? 'Finding...' : 'Search'}
            </button>
          </div>
          {searchError && (
            <p className="text-xs text-amber-700 dark:text-amber-300">{searchError}</p>
          )}
        </div>
      )}

      {status === 'ready' || status === 'loading' ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
          <div ref={mapContainerRef} className={cn('w-full', heightClassName)} />

          {status === 'ready' && (
            <div className="absolute left-3 top-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleMapType}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-md transition hover:bg-white dark:bg-slate-900/95 dark:text-slate-100"
                title="Switch between Map and Satellite view"
              >
                <Layers className="h-3.5 w-3.5 text-electric-600" aria-hidden="true" />
                {mapType === 'roadmap' ? 'Satellite' : 'Map'}
              </button>
              {(marker || userLocation) && (
                <button
                  type="button"
                  onClick={handleRecenter}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-md transition hover:bg-white dark:bg-slate-900/95 dark:text-slate-100"
                  title="Recenter map on pinned vehicle"
                >
                  <Crosshair className="h-3.5 w-3.5 text-parkgreen-600" aria-hidden="true" />
                  Recenter
                </button>
              )}
            </div>
          )}

          {interactive && status === 'ready' && (
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-xl bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm dark:bg-slate-900/90 dark:text-slate-200">
              Click anywhere on map to place pin
            </div>
          )}

          {status === 'loading' && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-100/90 text-sm font-medium text-slate-600 dark:bg-slate-900/90 dark:text-slate-300">
              Loading Google Maps...
            </div>
          )}

          {routeInfo?.distance && (
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-md dark:bg-slate-900/95 dark:text-slate-100">
              <Navigation className="h-3.5 w-3.5 text-electric-600" aria-hidden="true" />
              <span>
                {routeInfo.distance} • ~{routeInfo.duration} walk
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white dark:border-amber-900/50 dark:bg-slate-900">
          <div className="flex items-start gap-2.5 border-b border-amber-200/80 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">
                {status === 'unconfigured'
                  ? 'Google Maps API key not configured (VITE_GOOGLE_MAPS_API_KEY)'
                  : 'Google Maps API unavailable'}
              </p>
              <p className="mt-0.5 text-amber-800/90 dark:text-amber-300/90">
                {errorMessage ||
                  'Add VITE_GOOGLE_MAPS_API_KEY to .env to enable live Google Maps, Places search, and inline Directions. Interactive coordinate picker and Google Maps deep links remain active below.'}
              </p>
            </div>
          </div>

          {enableSearch && interactive && (
            <div className="border-b border-slate-100 p-3 dark:border-slate-800">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={fallbackSearch}
                  onChange={(e) => setFallbackSearch(e.target.value)}
                  placeholder="Quick-pick a campus parking zone or click the map grid..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {filteredPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onLocationSelect?.(preset.coords, preset.label)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-electric-500 hover:text-electric-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={
              interactive
                ? 'Interactive coordinate fallback map; click to place pin'
                : 'Parking location coordinate preview'
            }
            onClick={handleFallbackCanvasClick}
            className={cn(
              'relative flex w-full flex-col items-center justify-center bg-slate-50 bg-grid-pattern p-4 text-center dark:bg-slate-950',
              interactive && 'cursor-crosshair',
              heightClassName
            )}
          >
            <svg
              viewBox="0 0 360 180"
              className="pointer-events-none h-full max-h-44 w-full max-w-md opacity-90"
              aria-hidden="true"
            >
              <rect
                x="12"
                y="12"
                width="336"
                height="156"
                rx="16"
                className="fill-white/80 stroke-slate-200 dark:fill-slate-900/80 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              <path
                d="M40 130 L120 95 L210 110 L290 56"
                className={
                  showRoute && userLocation && marker
                    ? 'stroke-electric-600'
                    : 'stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth="3"
                strokeDasharray={showRoute && userLocation && marker ? '6 4' : '4 4'}
                fill="none"
              />
              {userLocation && (
                <g transform="translate(40, 130)">
                  <circle r="9" className="fill-electric-600/20" />
                  <circle r="5" className="fill-electric-600 stroke-white" strokeWidth="2" />
                </g>
              )}
              <g transform="translate(290, 56)">
                <circle r="14" className="fill-parkgreen-600/15" />
                <circle r="7" className="fill-parkgreen-600 stroke-white" strokeWidth="2" />
              </g>
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
              {marker ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-parkgreen-50 px-3 py-1 font-semibold text-parkgreen-700 dark:bg-parkgreen-600/20 dark:text-emerald-300">
                  <MapPin className="h-3.5 w-3.5" />
                  Pin: {marker.lat.toFixed(5)}, {marker.lng.toFixed(5)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200/80 px-3 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <LocateFixed className="h-3.5 w-3.5" />
                  {interactive
                    ? 'Click anywhere here or use GPS to set coordinates'
                    : 'No GPS coordinates saved — indoor details available'}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {routeError && (
        <p className="text-xs text-amber-700 dark:text-amber-300">{routeError}</p>
      )}

      {showExternalLink && marker && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Coordinates: <code className="font-mono">{marker.lat.toFixed(5)}, {marker.lng.toFixed(5)}</code>
          </span>
          <a
            href={
              showRoute && userLocation
                ? buildGoogleMapsDirectionsLink(marker.lat, marker.lng, userLocation.lat, userLocation.lng)
                : buildGoogleMapsLink(marker.lat, marker.lng, markerTitle)
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-electric-600 hover:text-electric-700 dark:text-electric-500"
          >
            {showRoute ? 'Open Turn-by-Turn in Google Maps' : 'Open in Google Maps'}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
};
