import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import type {
  BodyType,
  CreateVehiclePayload,
  FuelType,
  TransmissionType,
} from '@shared/models';
import {
  createListingId,
  ownershipTypeFromCount,
} from '@shared/utils';
import {
  indianPhoneValidator,
  nonNegativeNumberValidator,
  optionalUrlValidator,
  pincodeValidator,
  positiveNumberValidator,
  yearRangeValidator,
} from '@shared/validators';
import { SellerService } from '../../services/seller.service';
import { VehicleService } from '../../../vehicles/services/vehicle.service';

@Component({
  selector: 'app-sell-vehicle-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sell-vehicle-page.html',
  styleUrl: './sell-vehicle-page.css',
})
export class SellVehiclePage {
  private readonly fb = inject(FormBuilder);
  private readonly sellerService = inject(SellerService);
  private readonly vehicleService = inject(VehicleService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitted = signal(false);

  protected readonly fuelOptions: FuelType[] = [
    'Petrol',
    'Diesel',
    'CNG',
    'Electric',
    'Hybrid',
    'LPG',
  ];
  protected readonly transmissionOptions: TransmissionType[] = [
    'Manual',
    'Automatic',
    'AMT',
    'CVT',
    'DCT',
  ];
  protected readonly bodyOptions: BodyType[] = [
    'Hatchback',
    'Sedan',
    'SUV',
    'MUV',
    'Coupe',
    'Convertible',
    'Pickup',
    'Van',
  ];

  protected readonly form = this.fb.nonNullable.group({
    sellerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, indianPhoneValidator]],
    email: ['', [Validators.email]],
    make: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
    model: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(40)]],
    variant: ['', [Validators.maxLength(60)]],
    modelYear: [
      new Date().getFullYear(),
      [Validators.required, yearRangeValidator(1980, new Date().getFullYear() + 1)],
    ],
    fuelType: ['Petrol' as FuelType, [Validators.required]],
    transmissionType: ['Manual' as TransmissionType, [Validators.required]],
    bodyType: ['' as BodyType | ''],
    colorName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
    listedPrice: [null as number | null, [Validators.required, positiveNumberValidator]],
    odometerReadingKM: [null as number | null, [Validators.required, nonNegativeNumberValidator]],
    numberOfOwners: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
    city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    state: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    pincode: ['', [pincodeValidator]],
    imageUrl: ['', [optionalUrlValidator]],
    negotiable: [true],
  });

  protected controlInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched || this.submitted());
  }

  protected errorMessage(controlName: string): string {
    const control = this.form.get(controlName);
    if (!control?.errors) {
      return '';
    }

    if (control.errors['required']) return 'This field is required.';
    if (control.errors['email']) return 'Enter a valid email address.';
    if (control.errors['indianPhone']) return 'Enter a valid 10-digit Indian mobile number.';
    if (control.errors['yearRange']) {
      return `Year must be between ${control.errors['yearRange'].minYear} and ${control.errors['yearRange'].maxYear}.`;
    }
    if (control.errors['positiveNumber']) return 'Enter a value greater than 0.';
    if (control.errors['nonNegativeNumber']) return 'Enter a value of 0 or more.';
    if (control.errors['url']) return 'Enter a valid http(s) image URL.';
    if (control.errors['pincode']) return 'Enter a valid 6-digit pincode.';
    if (control.errors['minlength']) return 'Value is too short.';
    if (control.errors['maxlength']) return 'Value is too long.';
    if (control.errors['min'] || control.errors['max']) return 'Value is out of range.';
    return 'Invalid value.';
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const owners = Number(value.numberOfOwners);
    const year = Number(value.modelYear);
    const price = Number(value.listedPrice);
    const odometer = Number(value.odometerReadingKM);

    this.submitting.set(true);

    this.sellerService
      .createSeller({
        name: value.sellerName.trim(),
        type: 'Individual',
        contact: {
          phone: value.phone.trim(),
          email: value.email.trim() || undefined,
        },
        address: {
          city: value.city.trim(),
          state: value.state.trim(),
        },
      })
      .pipe(
        switchMap((seller) => {
          const payload: CreateVehiclePayload = {
            listingId: createListingId(),
            manufacturingDetails: {
              manufacturer: value.make.trim(),
              make: value.make.trim(),
              model: value.model.trim(),
              variant: value.variant.trim() || undefined,
              manufacturingMonth: 1,
              manufacturingYear: year,
              registrationYear: year,
              modelYear: year,
            },
            color: {
              name: value.colorName.trim(),
            },
            specifications: {
              fuelType: value.fuelType,
              transmissionType: value.transmissionType,
              bodyType: value.bodyType || undefined,
            },
            ownership: {
              numberOfOwners: owners,
              ownershipType: ownershipTypeFromCount(owners),
              registrationState: value.state.trim(),
            },
            pricing: {
              listedPrice: price,
              negotiable: value.negotiable,
            },
            history: {
              odometerReadingKM: odometer,
              accidentSeverity: 'None',
              isAccidental: false,
              isFloodDamaged: false,
            },
            location: {
              city: value.city.trim(),
              state: value.state.trim(),
              pincode: value.pincode.trim() || undefined,
            },
            images: value.imageUrl.trim()
              ? [
                  {
                    url: value.imageUrl.trim(),
                    angle: 'Front',
                    isPrimary: true,
                  },
                ]
              : [],
            seller: seller._id,
            status: 'UnderInspection',
            isCertified: false,
            isFeatured: false,
          };

          return this.vehicleService.createVehicle(payload);
        }),
      )
      .subscribe({
        next: (vehicle) => {
          this.submitting.set(false);
          void this.router.navigate(['/vehicles', vehicle._id]);
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.submitError.set(this.readApiError(error));
        },
      });
  }

  private readApiError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message;
      if (typeof message === 'string' && message.trim()) {
        return message;
      }

      if (Array.isArray(error.error?.errors)) {
        return error.error.errors
          .map((item: { message?: string; path?: unknown }) => {
            const path = Array.isArray(item.path) ? item.path.join('.') : '';
            return path ? `${path}: ${item.message}` : item.message;
          })
          .filter(Boolean)
          .join(' ');
      }

      return 'Could not submit your vehicle. Please check details and try again.';
    }

    return 'Could not submit your vehicle. Please try again.';
  }
}
