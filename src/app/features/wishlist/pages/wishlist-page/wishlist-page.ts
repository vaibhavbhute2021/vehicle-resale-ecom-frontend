import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import type { WishlistItem } from '@shared/models';
import { VehicleCard } from '../../../vehicles/components/vehicle-card/vehicle-card';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-wishlist-page',
  imports: [RouterLink, VehicleCard],
  templateUrl: './wishlist-page.html',
  styleUrl: './wishlist-page.css',
})
export class WishlistPage implements OnInit {
  private readonly wishlistService = inject(WishlistService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly items = this.wishlistService.wishlistItems;

  ngOnInit(): void {
    this.wishlistService
      .refresh()
      .pipe(
        catchError(() => {
          this.error.set('Could not load your wishlist.');
          return of([]);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loading.set(false));
  }

  protected vehicleOf(item: WishlistItem) {
    return this.wishlistService.vehicleOf(item);
  }

  protected remove(item: WishlistItem, event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.wishlistService.remove(item._id).subscribe({
      error: () => this.error.set('Could not remove that vehicle.'),
    });
  }
}
