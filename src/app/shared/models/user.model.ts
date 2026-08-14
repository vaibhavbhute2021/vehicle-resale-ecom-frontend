export type UserType = 'Individual' | 'Dealer' | 'Admin' | 'Staff';

/** Backend auth user payload (cookie session). */
export interface AuthUser {
  _id: string;
  firstName: string;
  lastName?: string;
  email?: string;
  phone: string;
  countryCode?: string;
  userType: UserType;
  profilePhoto?: string;
  twoFactorEnabled?: boolean;
  isBanned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** @deprecated Prefer AuthUser for API sessions */
export type UserRole = 'buyer' | 'seller' | 'dealer' | 'admin';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email?: string;
  phone?: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName?: string;
  email: string;
  phone: string;
  countryCode?: string;
  password: string;
}

export interface AuthSessionResponse {
  user: AuthUser;
  requires2fa: false;
}

export interface AuthTwoFactorChallenge {
  requires2fa: true;
  challengeToken: string;
}

export type LoginResponse = AuthSessionResponse | AuthTwoFactorChallenge;

export interface TwoFactorSetupResponse {
  secret: string;
  otpauthUrl: string;
  qrCodeDataUrl: string;
}

export interface TwoFactorEnableResponse {
  enabled: true;
  backupCodes: string[];
}
