import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { Vehicle } from '@shared/models';
import { formatCurrency, formatMileage, getPrimaryImageUrl } from '@shared/utils';
import { AuthService } from '@core/services';
import { VehicleService } from '../../services/vehicle.service';
import { WishlistService } from '../../../wishlist/services/wishlist.service';
import { BookingService } from '../../../bookings/services/booking.service';

@Component({
  selector: 'app-vehicle-detail-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './vehicle-detail-page.html',
  styleUrl: './vehicle-detail-page.css',
})
export class VehicleDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly vehicleService = inject(VehicleService);
  private readonly wishlist = inject(WishlistService);
  private readonly bookings = inject(BookingService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly vehicle = signal<Vehicle | null>(null);
  protected readonly loading = signal(true);
  protected readonly notFound = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showBookingForm = signal(false);
  protected readonly bookingSubmitting = signal(false);
  protected readonly bookingError = signal<string | null>(null);
  protected readonly bookingSuccess = signal<string | null>(null);

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatMileage = formatMileage;

  protected readonly timeSlots = [
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM',
  ];

  protected readonly bookingForm = this.fb.nonNullable.group({
    scheduledDate: ['', Validators.required],
    scheduledTime: ['', Validators.required],
    city: [''],
  });

  protected readonly image = computed(() =>
    this.vehicle() ? getPrimaryImageUrl(this.vehicle()!.images) : '',
  );
  protected readonly saved = computed(() => {
    const id = this.vehicle()?._id;
    return id ? this.wishlist.isSaved(id) : false;
  });
  protected readonly pending = computed(() => {
    const id = this.vehicle()?._id;
    return id ? this.wishlist.isPending(id) : false;
  });
  protected readonly canBook = computed(() => {
    const status = this.vehicle()?.status;
    return status !== 'Sold' && status !== 'Delisted';
  });

  protected readonly bookBlockedReason = computed(() => {
    const status = this.vehicle()?.status;
    if (status === 'Sold') return 'This vehicle is sold and cannot be booked for a test drive.';
    if (status === 'Delisted') return 'This listing is delisted.';
    return null;
  });
  protected readonly minDate = this.toDateInputValue(new Date());

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.vehicleService
      .getVehicleById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicle) => {
          this.vehicle.set(vehicle);
          this.bookingForm.patchValue({ city: vehicle.location.city ?? '' });
          this.notFound.set(false);
          this.loading.set(false);
        },
        error: () => {
          this.vehicle.set(null);
          this.notFound.set(true);
          this.error.set('Vehicle could not be loaded.');
          this.loading.set(false);
        },
      });
  }

  protected toggleWishlist(): void {
    const id = this.vehicle()?._id;
    if (!id) return;

    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: `/vehicles/${id}` },
      });
      return;
    }

    this.wishlist.toggle(id).subscribe();
  }

  protected openBookingForm(): void {
    const id = this.vehicle()?._id;
    if (!id) return;

    this.bookingError.set(null);
    this.bookingSuccess.set(null);

    if (!this.canBook()) {
      this.bookingError.set(this.bookBlockedReason() ?? 'Test drive is not available for this vehicle.');
      this.showBookingForm.set(false);
      return;
    }

    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: `/vehicles/${id}` },
      });
      return;
    }

    this.showBookingForm.set(true);
  }

  protected submitBooking(): void {
    this.bookingError.set(null);
    this.bookingSuccess.set(null);

    const vehicle = this.vehicle();
    if (!vehicle) return;

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const { scheduledDate, scheduledTime, city } = this.bookingForm.getRawValue();
    this.bookingSubmitting.set(true);

    this.bookings
      .schedule({
        vehicle: vehicle._id,
        scheduledDate,
        scheduledTime,
        location: {
          city: city || vehicle.location.city,
          address: `${city || vehicle.location.city}, ${vehicle.location.state}`,
        },
      })
      .subscribe({
        next: () => {
          this.bookingSubmitting.set(false);
          this.bookingSuccess.set('Test drive scheduled. You can manage it under Bookings.');
          this.showBookingForm.set(false);
          this.bookingForm.patchValue({ scheduledDate: '', scheduledTime: '' });
        },
        error: (err: HttpErrorResponse) => {
          this.bookingSubmitting.set(false);
          this.bookingError.set(err.error?.message ?? 'Could not schedule test drive');
        },
      });
  }

  private toDateInputValue(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
