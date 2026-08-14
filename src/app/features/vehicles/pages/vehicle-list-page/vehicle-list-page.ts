import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, startWith, switchMap, tap } from 'rxjs';
import type { FuelType, Vehicle } from '@shared/models';
import { VehicleCard } from '../../components/vehicle-card/vehicle-card';
import { VehicleService } from '../../services/vehicle.service';

@Component({
  selector: 'app-vehicle-list-page',
  imports: [ReactiveFormsModule, RouterLink, VehicleCard],
  templateUrl: './vehicle-list-page.html',
  styleUrl: './vehicle-list-page.css',
})
export class VehicleListPage implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly filtersForm = this.fb.nonNullable.group({
    search: [''],
    fuelType: ['' as FuelType | ''],
    city: [''],
    status: ['Available' as '' | 'Available' | 'Reserved' | 'Sold' | 'UnderInspection'],
  });

  protected readonly fuelOptions: Array<{ label: string; value: FuelType | '' }> = [
    { label: 'All fuels', value: '' },
    { label: 'Petrol', value: 'Petrol' },
    { label: 'Diesel', value: 'Diesel' },
    { label: 'Electric', value: 'Electric' },
    { label: 'Hybrid', value: 'Hybrid' },
    { label: 'CNG', value: 'CNG' },
    { label: 'LPG', value: 'LPG' },
  ];

  protected readonly statusOptions = [
    { label: 'Available', value: 'Available' as const },
    { label: 'All statuses', value: '' as const },
    { label: 'Reserved', value: 'Reserved' as const },
    { label: 'Under inspection', value: 'UnderInspection' as const },
    { label: 'Sold', value: 'Sold' as const },
  ];

  ngOnInit(): void {
    this.filtersForm.valueChanges
      .pipe(
        startWith(this.filtersForm.getRawValue()),
        debounceTime(250),
        distinctUntilChanged(
          (prev, curr) =>
            prev.search === curr.search &&
            prev.fuelType === curr.fuelType &&
            prev.city === curr.city &&
            prev.status === curr.status,
        ),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((filters) => {
          const search = filters.search?.trim();
          return this.vehicleService.getVehicles({
            fuelType: filters.fuelType || undefined,
            city: filters.city?.trim() || undefined,
            make: search || undefined,
            status: filters.status || undefined,
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (vehicles) => {
          this.vehicles.set(vehicles);
          this.loading.set(false);
        },
        error: () => {
          this.vehicles.set([]);
          this.loading.set(false);
          this.error.set('Unable to load vehicles from the server. Please try again.');
        },
      });
  }
}
