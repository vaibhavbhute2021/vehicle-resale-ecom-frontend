import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { Vehicle } from '@shared/models';
import { formatCurrency, formatMileage, getPrimaryImageUrl } from '@shared/utils';
import { AuthService } from '@core/services';
import { WishlistService } from '../../../wishlist/services/wishlist.service';

@Component({
  selector: 'app-vehicle-card',
  imports: [RouterLink],
  templateUrl: './vehicle-card.html',
  styleUrl: './vehicle-card.css',
})
export class VehicleCard {
  private readonly auth = inject(AuthService);
  private readonly wishlist = inject(WishlistService);
  private readonly router = inject(Router);

  readonly vehicle = input.required<Vehicle>();
  /** Hide heart when parent already shows a remove control (wishlist page). */
  readonly showWishlistToggle = input(true);

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatMileage = formatMileage;

  protected readonly image = computed(() => getPrimaryImageUrl(this.vehicle().images));
  protected readonly title = computed(() => {
    const vehicle = this.vehicle();
    const year = vehicle.manufacturingDetails.modelYear;
    return `${year} ${vehicle.manufacturingDetails.make} ${vehicle.manufacturingDetails.model}`;
  });
  protected readonly variant = computed(() => this.vehicle().manufacturingDetails.variant ?? '');
  protected readonly price = computed(() => this.vehicle().pricing.listedPrice);
  protected readonly mileage = computed(() => this.vehicle().history.odometerReadingKM);
  protected readonly fuelType = computed(() => this.vehicle().specifications.fuelType);
  protected readonly transmission = computed(() => this.vehicle().specifications.transmissionType);
  protected readonly city = computed(() => this.vehicle().location.city);
  protected readonly owners = computed(() => this.vehicle().ownership.numberOfOwners);
  protected readonly bodyType = computed(() => this.vehicle().specifications.bodyType ?? 'Car');

  protected readonly saved = computed(() => this.wishlist.isSaved(this.vehicle()._id));
  protected readonly pending = computed(() => this.wishlist.isPending(this.vehicle()._id));

  protected toggleWishlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: '/vehicles' },
      });
      return;
    }

    this.wishlist.toggle(this.vehicle()._id).subscribe();
  }
}
