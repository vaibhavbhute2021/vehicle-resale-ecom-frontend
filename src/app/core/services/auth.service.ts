import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap, throwError } from 'rxjs';
import { environment } from '@env/environment';
import { APP_CONSTANTS } from '@shared/constants';
import type {
  ApiResponse,
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  TwoFactorEnableResponse,
  TwoFactorSetupResponse,
} from '@shared/models';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly currentUser = signal<AuthUser | null>(this.readStoredUser());
  private readonly bootstrapped = signal(false);
  private refreshInFlight: Observable<AuthUser | null> | null = null;

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isReady = this.bootstrapped.asReadonly();

  private get baseUrl(): string {
    return environment.apiBaseUrl;
  }

  /** Restore session from HttpOnly cookies via /auth/me */
  bootstrap(): Observable<AuthUser | null> {
    if (!this.isBrowser) {
      this.bootstrapped.set(true);
      return of(null);
    }

    return this.http
      .get<ApiResponse<AuthUser>>(`${this.baseUrl}/auth/me`, { withCredentials: true })
      .pipe(
        map((res) => res.data),
        tap((user) => this.setUser(user)),
        catchError(() => {
          this.clearSession();
          return of(null);
        }),
        tap(() => this.bootstrapped.set(true)),
      );
  }

  register(payload: RegisterRequest): Observable<AuthUser> {
    return this.http
      .post<ApiResponse<{ user: AuthUser; requires2fa: false }>>(
        `${this.baseUrl}/auth/register`,
        payload,
        { withCredentials: true },
      )
      .pipe(
        map((res) => res.data.user),
        tap((user) => this.setUser(user)),
      );
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<ApiResponse<LoginResponse>>(`${this.baseUrl}/auth/login`, payload, {
        withCredentials: true,
      })
      .pipe(
        map((res) => res.data),
        tap((data) => {
          if (!data.requires2fa) {
            this.setUser(data.user);
          }
        }),
      );
  }

  verifyTwoFactor(challengeToken: string, code: string): Observable<AuthUser> {
    return this.http
      .post<ApiResponse<{ user: AuthUser; requires2fa: false }>>(
        `${this.baseUrl}/auth/2fa/verify`,
        { challengeToken, code },
        { withCredentials: true },
      )
      .pipe(
        map((res) => res.data.user),
        tap((user) => this.setUser(user)),
      );
  }

  refresh(): Observable<AuthUser | null> {
    if (!this.isBrowser) {
      return of(null);
    }
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }

    this.refreshInFlight = this.http
      .post<ApiResponse<{ user: AuthUser }>>(`${this.baseUrl}/auth/refresh`, {}, {
        withCredentials: true,
      })
      .pipe(
        map((res) => res.data.user),
        tap((user) => this.setUser(user)),
        catchError((err) => {
          this.clearSession();
          return throwError(() => err);
        }),
        finalize(() => {
          this.refreshInFlight = null;
        }),
      );

    return this.refreshInFlight;
  }

  logout(): Observable<void> {
    return this.http
      .post<ApiResponse<null>>(`${this.baseUrl}/auth/logout`, {}, { withCredentials: true })
      .pipe(
        map(() => undefined),
        catchError(() => of(undefined)),
        tap(() => this.clearSession()),
      );
  }

  setupTwoFactor(): Observable<TwoFactorSetupResponse> {
    return this.http
      .post<ApiResponse<TwoFactorSetupResponse>>(
        `${this.baseUrl}/auth/2fa/setup`,
        {},
        { withCredentials: true },
      )
      .pipe(map((res) => res.data));
  }

  enableTwoFactor(code: string): Observable<TwoFactorEnableResponse> {
    return this.http
      .post<ApiResponse<TwoFactorEnableResponse>>(
        `${this.baseUrl}/auth/2fa/enable`,
        { code },
        { withCredentials: true },
      )
      .pipe(
        map((res) => res.data),
        tap(() => {
          const user = this.currentUser();
          if (user) {
            this.setUser({ ...user, twoFactorEnabled: true });
          }
        }),
      );
  }

  disableTwoFactor(password: string, code: string): Observable<{ enabled: false }> {
    return this.http
      .post<ApiResponse<{ enabled: false }>>(
        `${this.baseUrl}/auth/2fa/disable`,
        { password, code },
        { withCredentials: true },
      )
      .pipe(
        map((res) => res.data),
        tap(() => {
          const user = this.currentUser();
          if (user) {
            this.setUser({ ...user, twoFactorEnabled: false });
          }
        }),
      );
  }

  clearSession(): void {
    this.storage.removeItem(APP_CONSTANTS.STORAGE_KEYS.USER);
    this.currentUser.set(null);
  }

  private setUser(user: AuthUser): void {
    this.currentUser.set(user);
    this.storage.setItem(APP_CONSTANTS.STORAGE_KEYS.USER, JSON.stringify(user));
  }

  private readStoredUser(): AuthUser | null {
    const raw = this.storage.getItem(APP_CONSTANTS.STORAGE_KEYS.USER);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
