import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import type { TestDrive } from '@shared/models';
import { formatCurrency, getPrimaryImageUrl } from '@shared/utils';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-bookings-page',
  imports: [RouterLink, DatePipe],
  templateUrl: './bookings-page.html',
  styleUrl: './bookings-page.css',
})
export class BookingsPage implements OnInit {
  private readonly bookings = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly items = signal<TestDrive[]>([]);
  protected readonly cancellingId = signal<string | null>(null);

  protected readonly formatCurrency = formatCurrency;
  protected readonly getPrimaryImageUrl = getPrimaryImageUrl;

  ngOnInit(): void {
    this.reload();
  }

  protected titleOf(item: TestDrive): string {
    return this.bookings.vehicleTitle(item);
  }

  protected vehicleOf(item: TestDrive) {
    return this.bookings.vehicleOf(item);
  }

  protected canCancel(item: TestDrive): boolean {
    return item.status === 'Scheduled' || item.status === 'Rescheduled';
  }

  protected cancel(item: TestDrive): void {
    this.cancellingId.set(item._id);
    this.bookings.cancel(item._id, 'Cancelled by buyer').subscribe({
      next: (updated) => {
        this.items.update((list) =>
          list.map((row) => (row._id === updated._id ? updated : row)),
        );
        this.cancellingId.set(null);
      },
      error: () => {
        this.error.set('Could not cancel that booking.');
        this.cancellingId.set(null);
      },
    });
  }

  private reload(): void {
    this.loading.set(true);
    this.bookings
      .listMine()
      .pipe(
        catchError(() => {
          this.error.set('Could not load your bookings.');
          return of([]);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this.items.set(items);
        this.loading.set(false);
      });
  }
}
