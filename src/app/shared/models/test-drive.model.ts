import type { Vehicle } from './vehicle.model';
import type { AuthUser } from './user.model';

export type TestDriveStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Cancelled'
  | 'NoShow'
  | 'Rescheduled';

export interface TestDrive {
  _id: string;
  vehicle: string | Vehicle;
  buyer: string | Pick<AuthUser, '_id' | 'firstName' | 'lastName' | 'email' | 'phone'>;
  seller?: string | { _id: string };
  scheduledDate: string;
  scheduledTime?: string;
  slotDuration?: number;
  location?: {
    address?: string;
    city?: string;
    lat?: number;
    lng?: number;
  };
  status: TestDriveStatus;
  cancelReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTestDrivePayload {
  vehicle: string;
  scheduledDate: string;
  scheduledTime: string;
  slotDuration?: number;
  location?: {
    address?: string;
    city?: string;
  };
}
