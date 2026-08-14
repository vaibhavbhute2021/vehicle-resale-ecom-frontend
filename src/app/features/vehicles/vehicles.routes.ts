import { Routes } from '@angular/router';
import { VehicleDetailPage } from './pages/vehicle-detail-page/vehicle-detail-page';
import { VehicleListPage } from './pages/vehicle-list-page/vehicle-list-page';

export const VEHICLE_ROUTES: Routes = [
  {
    path: '',
    component: VehicleListPage,
  },
  {
    path: ':id',
    component: VehicleDetailPage,
  },
];
