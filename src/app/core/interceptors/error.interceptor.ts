import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '@core/services';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isAuthEndpoint =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/register') ||
        req.url.includes('/auth/refresh') ||
        req.url.includes('/auth/2fa/verify') ||
        req.url.includes('/auth/logout') ||
        req.url.includes('/auth/me');

      if (error.status === 401 && !isAuthEndpoint && !req.headers.has('X-Retry')) {
        return auth.refresh().pipe(
          switchMap(() =>
            next(
              req.clone({
                setHeaders: { 'X-Retry': '1' },
                withCredentials: true,
              }),
            ),
          ),
          catchError((refreshError) => {
            auth.clearSession();
            void router.navigate(['/auth/login']);
            return throwError(() => refreshError);
          }),
        );
      }

      if (error.status === 401 && isAuthEndpoint && !req.url.includes('/auth/login')) {
        // soft-fail for bootstrap/me
      }

      return throwError(() => error);
    }),
  );
};
