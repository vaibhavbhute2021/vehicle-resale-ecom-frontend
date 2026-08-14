export type SellerType = 'Individual' | 'Dealer' | 'Platform';

export interface SellerContact {
  phone: string;
  email?: string;
}

export interface Seller {
  _id: string;
  user?: string;
  name: string;
  type: SellerType;
  contact: SellerContact;
  dealerInfo?: {
    businessName?: string;
    gstNumber?: string;
    isVerified?: boolean;
  };
  address?: {
    city?: string;
    state?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSellerPayload {
  name: string;
  type: SellerType;
  contact: SellerContact;
  address?: {
    city?: string;
    state?: string;
  };
}
