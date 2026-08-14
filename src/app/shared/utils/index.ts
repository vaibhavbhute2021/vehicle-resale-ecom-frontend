export function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMileage(km: number): string {
  return `${new Intl.NumberFormat('en-IN').format(km)} km`;
}

export function titleCase(value: string): string {
  return value
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getVehicleId(vehicle: { _id: string }): string {
  return vehicle._id;
}

export function getPrimaryImageUrl(
  images: Array<{ url: string; isPrimary?: boolean }> | undefined,
  fallback = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
): string {
  if (!images?.length) {
    return fallback;
  }

  return images.find((image) => image.isPrimary)?.url ?? images[0].url;
}

export function ownershipTypeFromCount(owners: number): 'First' | 'Second' | 'Third' | 'Fourth+' {
  if (owners <= 1) return 'First';
  if (owners === 2) return 'Second';
  if (owners === 3) return 'Third';
  return 'Fourth+';
}

export function createListingId(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VR-${stamp}-${random}`;
}
