import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '@core/services';
import type { ApiResponse, CreateTestDrivePayload, TestDrive, Vehicle } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly api = inject(ApiService);

  listMine(): Observable<TestDrive[]> {
    return this.api
      .get<ApiResponse<TestDrive[]>>('/test-drives')
      .pipe(map((res) => res.data ?? []));
  }

  schedule(payload: CreateTestDrivePayload): Observable<TestDrive> {
    return this.api
      .post<ApiResponse<TestDrive>>('/test-drives', payload)
      .pipe(map((res) => res.data));
  }

  cancel(testDriveId: string, cancelReason?: string): Observable<TestDrive> {
    return this.api
      .post<ApiResponse<TestDrive>>(`/test-drives/${testDriveId}/cancel`, {
        cancelReason,
      })
      .pipe(map((res) => res.data));
  }

  vehicleOf(item: TestDrive): Vehicle | null {
    if (!item.vehicle || typeof item.vehicle === 'string') return null;
    return item.vehicle;
  }

  vehicleTitle(item: TestDrive): string {
    const vehicle = this.vehicleOf(item);
    if (!vehicle) return 'Vehicle';
    const { modelYear, make, model } = vehicle.manufacturingDetails;
    return `${modelYear} ${make} ${model}`;
  }
}
