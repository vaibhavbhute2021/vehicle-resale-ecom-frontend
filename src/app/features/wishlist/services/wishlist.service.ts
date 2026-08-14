import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { ApiService, AuthService } from '@core/services';
import type { ApiResponse, Vehicle, WishlistItem, WishlistToggleResult } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  private readonly items = signal<WishlistItem[]>([]);
  private readonly loaded = signal(false);
  private readonly pendingIds = signal<ReadonlySet<string>>(new Set());

  readonly wishlistItems = this.items.asReadonly();
  readonly vehicleIds = computed(() => {
    const ids = new Set<string>();
    for (const item of this.items()) {
      const id = this.vehicleIdOf(item);
      if (id) ids.add(id);
    }
    return ids;
  });
  readonly count = computed(() => this.items().length);

  constructor() {
    effect(() => {
      const user = this.auth.user();
      if (user) {
        this.refresh().subscribe();
      } else {
        this.items.set([]);
        this.loaded.set(false);
      }
    });
  }

  isSaved(vehicleId: string): boolean {
    return this.vehicleIds().has(vehicleId);
  }

  isPending(vehicleId: string): boolean {
    return this.pendingIds().has(vehicleId);
  }

  refresh(): Observable<WishlistItem[]> {
    if (!this.auth.isAuthenticated()) {
      this.items.set([]);
      this.loaded.set(true);
      return of([]);
    }

    return this.api.get<ApiResponse<WishlistItem[]>>('/wishlists').pipe(
      map((res) => res.data ?? []),
      tap((data) => {
        this.items.set(data);
        this.loaded.set(true);
      }),
      catchError((err) => {
        this.loaded.set(true);
        return throwError(() => err);
      }),
    );
  }

  getVehicles(): Vehicle[] {
    return this.items()
      .map((item) => this.vehicleOf(item))
      .filter((vehicle): vehicle is Vehicle => !!vehicle);
  }

  toggle(vehicleId: string): Observable<WishlistToggleResult> {
    if (!this.auth.isAuthenticated()) {
      return throwError(() => new Error('AUTH_REQUIRED'));
    }

    this.setPending(vehicleId, true);
    return this.api
      .post<ApiResponse<WishlistToggleResult>>('/wishlists/toggle', { vehicle: vehicleId })
      .pipe(
        map((res) => res.data),
        tap((result) => {
          if (result.added && result.item) {
            this.items.update((current) => [result.item!, ...current.filter((i) => this.vehicleIdOf(i) !== vehicleId)]);
          } else {
            this.items.update((current) =>
              current.filter((item) => this.vehicleIdOf(item) !== vehicleId),
            );
          }
          this.setPending(vehicleId, false);
        }),
        catchError((err) => {
          this.setPending(vehicleId, false);
          return throwError(() => err);
        }),
      );
  }

  remove(wishlistId: string): Observable<void> {
    return this.api.delete<ApiResponse<null>>(`/wishlists/${wishlistId}`).pipe(
      map(() => undefined),
      tap(() => {
        this.items.update((current) => current.filter((item) => item._id !== wishlistId));
      }),
    );
  }

  removeByVehicle(vehicleId: string): Observable<void> {
    return this.api.delete<ApiResponse<null>>(`/wishlists/vehicle/${vehicleId}`).pipe(
      map(() => undefined),
      tap(() => {
        this.items.update((current) =>
          current.filter((item) => this.vehicleIdOf(item) !== vehicleId),
        );
      }),
    );
  }

  vehicleIdOf(item: WishlistItem): string | null {
    if (typeof item.vehicle === 'string') return item.vehicle;
    return item.vehicle?._id ?? null;
  }

  vehicleOf(item: WishlistItem): Vehicle | null {
    if (!item.vehicle || typeof item.vehicle === 'string') return null;
    return item.vehicle;
  }

  private setPending(vehicleId: string, pending: boolean): void {
    this.pendingIds.update((current) => {
      const next = new Set(current);
      if (pending) next.add(vehicleId);
      else next.delete(vehicleId);
      return next;
    });
  }
}
