import { Routes } from '@angular/router';
import { authGuard } from '@core/guards';
import { SellVehiclePage } from './pages/sell-vehicle-page/sell-vehicle-page';
import { SellerPage } from './pages/seller-page/seller-page';

export const SELLER_ROUTES: Routes = [
  {
    path: '',
    component: SellerPage,
  },
  {
    path: 'sell',
    canActivate: [authGuard],
    component: SellVehiclePage,
  },
];
