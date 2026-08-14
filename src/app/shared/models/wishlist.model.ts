import type { Vehicle } from './vehicle.model';
import type { AuthUser } from './user.model';

export interface WishlistItem {
  _id: string;
  user: string | Pick<AuthUser, '_id' | 'firstName' | 'lastName' | 'email' | 'phone' | 'userType'>;
  vehicle: string | Vehicle;
  isNotified?: boolean;
  savedNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WishlistToggleResult {
  added: boolean;
  vehicleId: string;
  wishlistId: string | null;
  item?: WishlistItem;
}
