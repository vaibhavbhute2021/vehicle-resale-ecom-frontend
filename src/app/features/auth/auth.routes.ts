import { Routes } from '@angular/router';
import { guestGuard } from '@core/guards';
import { LoginPage } from './pages/login-page/login-page';
import { RegisterPage } from './pages/register-page/register-page';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    component: LoginPage,
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    component: RegisterPage,
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
];
