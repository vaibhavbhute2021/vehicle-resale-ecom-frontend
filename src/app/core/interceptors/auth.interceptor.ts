import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Cookie-based auth: browsers send HttpOnly cookies when withCredentials is set.
 * No Bearer token is attached from JavaScript.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.withCredentials) {
    return next(req);
  }
  return next(req.clone({ withCredentials: true }));
};
