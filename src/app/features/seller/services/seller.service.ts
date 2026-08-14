import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from '@core/services';
import type { ApiResponse, CreateSellerPayload, Seller } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class SellerService {
  private readonly api = inject(ApiService);

  createSeller(payload: CreateSellerPayload): Observable<Seller> {
    return this.api
      .post<ApiResponse<Seller>>('/sellers', payload)
      .pipe(map((response) => response.data));
  }
}
