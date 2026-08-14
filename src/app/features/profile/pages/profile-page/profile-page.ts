import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '@core/services';

@Component({
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  protected readonly user = this.auth.user;
  protected readonly busy = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly setupQr = signal<string | null>(null);
  protected readonly setupSecret = signal<string | null>(null);
  protected readonly backupCodes = signal<string[] | null>(null);

  protected readonly enableForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected readonly disableForm = this.fb.nonNullable.group({
    password: ['', Validators.required],
    code: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected startSetup(): void {
    this.clearAlerts();
    this.busy.set(true);
    this.auth.setupTwoFactor().subscribe({
      next: (data) => {
        this.busy.set(false);
        this.setupQr.set(data.qrCodeDataUrl);
        this.setupSecret.set(data.secret);
        this.backupCodes.set(null);
        this.message.set('Scan the QR code, then enter a code to enable 2FA.');
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.message ?? 'Could not start 2FA setup');
      },
    });
  }

  protected enable2fa(): void {
    this.clearAlerts();
    if (this.enableForm.invalid) {
      this.enableForm.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.auth.enableTwoFactor(this.enableForm.getRawValue().code).subscribe({
      next: (data) => {
        this.busy.set(false);
        this.backupCodes.set(data.backupCodes);
        this.setupQr.set(null);
        this.setupSecret.set(null);
        this.enableForm.reset();
        this.message.set('2FA enabled. Store these backup codes somewhere safe.');
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.message ?? 'Could not enable 2FA');
      },
    });
  }

  protected disable2fa(): void {
    this.clearAlerts();
    if (this.disableForm.invalid) {
      this.disableForm.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    const { password, code } = this.disableForm.getRawValue();
    this.auth.disableTwoFactor(password, code).subscribe({
      next: () => {
        this.busy.set(false);
        this.disableForm.reset();
        this.backupCodes.set(null);
        this.message.set('2FA disabled for your account.');
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(err.error?.message ?? 'Could not disable 2FA');
      },
    });
  }

  private clearAlerts(): void {
    this.error.set(null);
    this.message.set(null);
  }
}
