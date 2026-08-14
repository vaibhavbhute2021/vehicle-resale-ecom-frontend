import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const currentYear = new Date().getFullYear();

export const indianPhoneValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }

  return /^[6-9]\d{9}$/.test(value) ? null : { indianPhone: true };
};

export const yearRangeValidator = (minYear = 1980, maxYear = currentYear + 1): ValidatorFn => {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = Number(control.value);
    if (control.value === null || control.value === undefined || control.value === '') {
      return null;
    }

    if (!Number.isInteger(value) || value < minYear || value > maxYear) {
      return { yearRange: { minYear, maxYear } };
    }

    return null;
  };
};

export const positiveNumberValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  if (control.value === null || control.value === undefined || control.value === '') {
    return null;
  }

  const value = Number(control.value);
  return Number.isFinite(value) && value > 0 ? null : { positiveNumber: true };
};

export const nonNegativeNumberValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  if (control.value === null || control.value === undefined || control.value === '') {
    return null;
  }

  const value = Number(control.value);
  return Number.isFinite(value) && value >= 0 ? null : { nonNegativeNumber: true };
};

export const optionalUrlValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? null : { url: true };
  } catch {
    return { url: true };
  }
};

export const pincodeValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }

  return /^\d{6}$/.test(value) ? null : { pincode: true };
};
