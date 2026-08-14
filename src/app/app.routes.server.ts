import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // API-driven pages: client render avoids Express "Cannot GET" on deep links
  {
    path: 'vehicles/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'seller/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'wishlist',
    renderMode: RenderMode.Client,
  },
  {
    path: 'bookings',
    renderMode: RenderMode.Client,
  },
  {
    path: 'payments',
    renderMode: RenderMode.Client,
  },
  {
    path: 'profile',
    renderMode: RenderMode.Client,
  },
  {
    path: 'auth/**',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
