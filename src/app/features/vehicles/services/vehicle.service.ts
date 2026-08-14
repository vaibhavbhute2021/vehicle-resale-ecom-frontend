import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '@core/services';
import type { ApiResponse, CreateVehiclePayload, Vehicle, VehicleFilters } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly api = inject(ApiService);

  getVehicles(filters: VehicleFilters = {}): Observable<Vehicle[]> {
    const params = this.toParams(filters);
    return this.api
      .get<ApiResponse<Vehicle[]>>('/vehicles', params)
      .pipe(map((response) => response.data ?? []));
  }

  getVehicleById(id: string): Observable<Vehicle> {
    return this.api
      .get<ApiResponse<Vehicle>>(`/vehicles/${id}`)
      .pipe(map((response) => response.data));
  }

  getFeaturedVehicles(limit = 4): Observable<Vehicle[]> {
    return this.getVehicles({ status: 'Available' }).pipe(
      map((vehicles) => {
        const featured = vehicles.filter((vehicle) => vehicle.isFeatured);
        const source = featured.length ? featured : vehicles;
        return source.slice(0, limit);
      }),
    );
  }

  createVehicle(payload: CreateVehiclePayload): Observable<Vehicle> {
    return this.api
      .post<ApiResponse<Vehicle>>('/vehicles', payload)
      .pipe(map((response) => response.data));
  }

  private toParams(filters: VehicleFilters): Record<string, string | number | boolean> | undefined {
    const params: Record<string, string | number | boolean> = {};

    if (filters.make) params['make'] = filters.make;
    if (filters.model) params['model'] = filters.model;
    if (filters.city) params['city'] = filters.city;
    if (filters.fuelType) params['fuelType'] = filters.fuelType;
    if (filters.status) params['status'] = filters.status;
    if (filters.seller) params['seller'] = filters.seller;
    if (filters.minPrice != null) params['minPrice'] = filters.minPrice;
    if (filters.maxPrice != null) params['maxPrice'] = filters.maxPrice;

    return Object.keys(params).length ? params : undefined;
  }
}
