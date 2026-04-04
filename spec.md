# Barote Hospital - Offline PWA Functionality

## Current State
Barote Hospital Management System is a React + Motoko full-stack app with 9 pages (Dashboard, Patients, Appointments, Consultations, Prescriptions, Medicine Catalog, Lab Orders, Billing, Staff). All data is stored in the ICP backend canister. There is no service worker, no offline caching, no PWA manifest, and no offline indicator in the UI.

## Requested Changes (Diff)

### Add
- Service worker (`sw.js`) with a cache-first strategy for static assets (JS, CSS, fonts, images) and a network-first strategy for API/canister calls
- PWA web app manifest (`manifest.json`) with Barote Hospital name, icons, and theme color
- Offline data layer using `localStorage` as a read cache: when backend calls fail due to network issues, fall back to the last known data
- `useOfflineData` hook that wraps `useQueries` hooks to transparently serve cached data when offline
- Offline/Online status banner component shown at the top of the page when the device is offline
- PWA meta tags in `index.html` (manifest link, theme-color, apple-touch-icon)
- Service worker registration in `main.tsx`
- Pending changes queue: when offline, write operations (add/edit/delete) are queued in localStorage and synced when connectivity is restored, with a visible "Pending sync" indicator

### Modify
- `index.html` -- add manifest link, theme-color meta, apple-mobile-web-app meta tags
- `vite.config.js` -- ensure service worker file is not processed by Vite (kept as static asset)
- `App.tsx` -- integrate offline banner and sync status indicator in header area
- `main.tsx` -- register service worker on load
- All page hooks (useQueries) -- wrap with localStorage cache fallback so last-fetched data is returned when offline

### Remove
- Nothing removed

## Implementation Plan
1. Create `src/frontend/public/manifest.json` with PWA metadata
2. Create `src/frontend/public/sw.js` as a service worker with cache-first for static assets and network-first for API requests; include an offline fallback page strategy
3. Create `src/frontend/src/hooks/useOnlineStatus.ts` hook using `navigator.onLine` and `online`/`offline` events
4. Create `src/frontend/src/hooks/useOfflineCache.ts` with localStorage read/write helpers keyed by query name
5. Update `src/frontend/src/hooks/useQueries.ts` to persist fetched data to localStorage and use cached data as fallback `initialData` when offline
6. Create `src/frontend/src/components/OfflineBanner.tsx` showing a warning strip when offline with pending sync count
7. Create `src/frontend/src/hooks/usePendingQueue.ts` to queue write mutations when offline and re-run them on reconnection
8. Update `App.tsx` to include `<OfflineBanner />` above the main content
9. Update `index.html` with PWA meta tags and manifest link
10. Update `main.tsx` to register the service worker
