import { Routes } from '@angular/router';
import { authGuard } from '@core/guards';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/home/home.routes').then((m) => m.HOME_ROUTES),
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'vehicles',
    loadChildren: () => import('./features/vehicles/vehicles.routes').then((m) => m.VEHICLE_ROUTES),
  },
  {
    path: 'search',
    loadChildren: () => import('./features/search/search.routes').then((m) => m.SEARCH_ROUTES),
  },
  {
    path: 'wishlist',
    canActivate: [authGuard],
    loadChildren: () => import('./features/wishlist/wishlist.routes').then((m) => m.WISHLIST_ROUTES),
  },
  {
    path: 'bookings',
    canActivate: [authGuard],
    loadChildren: () => import('./features/bookings/bookings.routes').then((m) => m.BOOKINGS_ROUTES),
  },
  {
    path: 'payments',
    canActivate: [authGuard],
    loadChildren: () => import('./features/payments/payments.routes').then((m) => m.PAYMENTS_ROUTES),
  },
  {
    path: 'seller',
    loadChildren: () => import('./features/seller/seller.routes').then((m) => m.SELLER_ROUTES),
  },
  {
    path: 'dealership',
    loadChildren: () =>
      import('./features/dealership/dealership.routes').then((m) => m.DEALERSHIP_ROUTES),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadChildren: () => import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
  },
  {
    path: 'reviews',
    loadChildren: () => import('./features/reviews/reviews.routes').then((m) => m.REVIEWS_ROUTES),
  },
  {
    path: 'financing',
    loadChildren: () =>
      import('./features/financing/financing.routes').then((m) => m.FINANCING_ROUTES),
  },
  {
    path: 'inspection',
    loadChildren: () =>
      import('./features/inspection/inspection.routes').then((m) => m.INSPECTION_ROUTES),
  },
  {
    path: 'comparison',
    loadChildren: () =>
      import('./features/comparison/comparison.routes').then((m) => m.COMPARISON_ROUTES),
  },
  {
    path: 'support',
    loadChildren: () => import('./features/support/support.routes').then((m) => m.SUPPORT_ROUTES),
  },
  {
    path: 'offers',
    loadChildren: () => import('./features/offers/offers.routes').then((m) => m.OFFERS_ROUTES),
  },
  {
    path: 'coupons',
    loadChildren: () => import('./features/coupons/coupons.routes').then((m) => m.COUPONS_ROUTES),
  },
  {
    path: 'warranty',
    loadChildren: () => import('./features/warranty/warranty.routes').then((m) => m.WARRANTY_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
