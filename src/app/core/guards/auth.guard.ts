import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '@core/services';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  if (auth.isReady()) {
    return router.createUrlTree(['/auth/login']);
  }

  return auth.bootstrap().pipe(
    map((user) => (user ? true : router.createUrlTree(['/auth/login']))),
  );
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return router.createUrlTree(['/']);
  }

  if (auth.isReady()) {
    return true;
  }

  return auth.bootstrap().pipe(map((user) => (user ? router.createUrlTree(['/']) : true)));
};
