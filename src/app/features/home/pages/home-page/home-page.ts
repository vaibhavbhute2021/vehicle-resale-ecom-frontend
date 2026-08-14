import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import type { Vehicle } from '@shared/models';
import { VehicleCard } from '../../../vehicles/components/vehicle-card/vehicle-card';
import { VehicleService } from '../../../vehicles/services/vehicle.service';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, VehicleCard],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly featuredVehicles = signal<Vehicle[]>([]);

  ngOnInit(): void {
    this.vehicleService
      .getFeaturedVehicles(3)
      .pipe(
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((vehicles) => this.featuredVehicles.set(vehicles));
  }
}
