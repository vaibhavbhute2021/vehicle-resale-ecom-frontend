export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric' | 'Hybrid' | 'LPG';
export type TransmissionType = 'Manual' | 'Automatic' | 'AMT' | 'CVT' | 'DCT';
export type BodyType =
  | 'Hatchback'
  | 'Sedan'
  | 'SUV'
  | 'MUV'
  | 'Coupe'
  | 'Convertible'
  | 'Pickup'
  | 'Van';
export type DriveType = 'FWD' | 'RWD' | 'AWD' | '4WD';
export type OwnershipType = 'First' | 'Second' | 'Third' | 'Fourth+';
export type VehicleStatus = 'Available' | 'Reserved' | 'Sold' | 'UnderInspection' | 'Delisted';
export type ColorFinishType = 'Solid' | 'Metallic' | 'Glossy' | 'Matte' | 'Pearl';
export type AccidentSeverity = 'None' | 'Minor' | 'Moderate' | 'Major';
export type ImageAngle =
  | 'Front'
  | 'Rear'
  | 'Left'
  | 'Right'
  | 'Interior'
  | 'Engine'
  | 'Dashboard'
  | 'Tyre'
  | 'Boot'
  | 'Other';

export interface ManufacturingDetails {
  manufacturer: string;
  make: string;
  model: string;
  variant?: string;
  manufacturingMonth: number;
  manufacturingYear: number;
  registrationYear: number;
  modelYear: number;
  engineNumber?: string;
  chassisNumber?: string;
  countryOfOrigin?: string;
}

export interface ColorDetails {
  name: string;
  hexCode?: string;
  finishType?: ColorFinishType;
  isOriginalColor?: boolean;
}

export interface Specifications {
  fuelType: FuelType;
  transmissionType: TransmissionType;
  engineCapacityCC?: number;
  batteryCapacityKWh?: number;
  mileage?: number;
  power?: string;
  torque?: string;
  seatingCapacity?: number;
  groundClearanceMM?: number;
  fuelTankCapacityL?: number;
  bodyType?: BodyType;
  driveType?: DriveType;
}

export interface Ownership {
  numberOfOwners: number;
  ownershipType: OwnershipType;
  registrationNumber?: string;
  registrationState?: string;
  rcAvailable?: boolean;
  rcType?: 'Individual' | 'Company' | 'Taxi' | 'Commercial';
  hypothecation?: {
    isActive?: boolean;
    financierName?: string;
  };
  noc?: boolean;
}

export interface DocumentsChecklist {
  rcBook?: boolean;
  insurancePapers?: boolean;
  pucCertificate?: boolean;
  invoiceCopy?: boolean;
  duplicateKey?: boolean;
}

export interface InsuranceDetails {
  type?: 'Comprehensive' | 'Third Party' | 'None';
  validTill?: string;
  idv?: number;
  ncb?: number;
}

export interface Pricing {
  listedPrice: number;
  originalShowroomPrice?: number;
  discountAmount?: number;
  negotiable?: boolean;
  emi?: {
    startingFrom?: number;
    tenureMonths?: number;
    interestRate?: number;
  };
  exchangeBonusAvailable?: boolean;
}

export interface ServiceRecord {
  date?: string;
  odometerAtServiceKM?: number;
  serviceCenter?: string;
  workDone?: string;
  isAuthorizedServiceCenter?: boolean;
}

export interface History {
  isAccidental?: boolean;
  accidentSeverity?: AccidentSeverity;
  isFloodDamaged?: boolean;
  odometerReadingKM: number;
  isOdometerTampered?: boolean;
  serviceHistory?: ServiceRecord[];
}

export interface VehicleImage {
  url: string;
  angle?: ImageAngle;
  isPrimary?: boolean;
}

export interface LocationDetails {
  city: string;
  state: string;
  pincode?: string;
  hubOrShowroomId?: string;
  geo?: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface SellerSummary {
  _id: string;
  name: string;
  type?: 'Individual' | 'Dealer' | 'Platform';
  contact?: {
    phone: string;
    email?: string;
  };
}

export interface Vehicle {
  _id: string;
  listingId: string;
  manufacturingDetails: ManufacturingDetails;
  color: ColorDetails;
  specifications: Specifications;
  ownership: Ownership;
  documents?: DocumentsChecklist;
  insurance?: InsuranceDetails;
  pricing: Pricing;
  history: History;
  location: LocationDetails;
  images: VehicleImage[];
  features: string[];
  seller: string | SellerSummary;
  inspectionReport?: string;
  status: VehicleStatus;
  trustScore?: number;
  isCertified: boolean;
  isFeatured: boolean;
  views: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateVehiclePayload {
  listingId: string;
  manufacturingDetails: ManufacturingDetails;
  color: ColorDetails;
  specifications: Specifications;
  ownership: Ownership;
  documents?: DocumentsChecklist;
  insurance?: InsuranceDetails;
  pricing: Pricing;
  history: History;
  location: LocationDetails;
  images?: VehicleImage[];
  features?: string[];
  seller: string;
  status?: VehicleStatus;
  trustScore?: number;
  isCertified?: boolean;
  isFeatured?: boolean;
}

export interface VehicleFilters {
  make?: string;
  model?: string;
  city?: string;
  fuelType?: FuelType;
  status?: VehicleStatus;
  minPrice?: number;
  maxPrice?: number;
  seller?: string;
}

export type VehicleSortOption = 'price-asc' | 'price-desc' | 'year-desc' | 'mileage-asc';
