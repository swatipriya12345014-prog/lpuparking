// Google Maps JavaScript API Loader (reads VITE_GOOGLE_MAPS_API_KEY from env, never hardcoded)

export const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

export const isGoogleMapsConfigured = Boolean(
  GOOGLE_MAPS_API_KEY && GOOGLE_MAPS_API_KEY !== 'YOUR_RESTRICTED_API_KEY'
);

let loaderPromise: Promise<typeof google> | null = null;

declare global {
  interface Window {
    gm_authFailure?: () => void;
    __wdipGoogleMapsInit?: () => void;
  }
}

export function loadGoogleMaps(): Promise<typeof google> {
  if (!isGoogleMapsConfigured) {
    return Promise.reject(
      new Error(
        'Google Maps API key is not configured. Set VITE_GOOGLE_MAPS_API_KEY in your .env file.'
      )
    );
  }

  if (typeof window !== 'undefined' && window.google?.maps) {
    return Promise.resolve(window.google);
  }

  if (loaderPromise) {
    return loaderPromise;
  }

  loaderPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('google-maps-js-script');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.google?.maps) resolve(window.google);
        else reject(new Error('Google Maps failed to initialize.'));
      });
      existing.addEventListener('error', () => {
        loaderPromise = null;
        reject(new Error('Failed to load Google Maps JavaScript API script.'));
      });
      return;
    }

    window.gm_authFailure = () => {
      loaderPromise = null;
      reject(
        new Error(
          'Google Maps API authentication failed. Please verify VITE_GOOGLE_MAPS_API_KEY and billing/domain restrictions.'
        )
      );
    };

    window.__wdipGoogleMapsInit = () => {
      if (window.google?.maps) {
        resolve(window.google);
      } else {
        loaderPromise = null;
        reject(new Error('Google Maps loaded without maps namespace.'));
      }
    };

    const script = document.createElement('script');
    script.id = 'google-maps-js-script';
    script.async = true;
    script.defer = true;
    const params = new URLSearchParams({
      key: GOOGLE_MAPS_API_KEY,
      libraries: 'places',
      callback: '__wdipGoogleMapsInit',
      v: 'weekly',
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.onerror = () => {
      loaderPromise = null;
      reject(new Error('Network error while loading Google Maps JavaScript API.'));
    };
    document.head.appendChild(script);
  });

  return loaderPromise;
}
