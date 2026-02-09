// Pohkara coordinates
export const POKHARA_COORDS = {
  lat: 28.2096,
  lng: 83.9856,
} as const;

// All valid blood types 
export const BLOOD_TYPES = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodType = (typeof BLOOD_TYPES)[number];

// Default search radius in meters (5 km)
export const DEFAULT_RADIUS = 5000;

// Minimum and maximum search radius in meters
export const MIN_RADIUS = 1000; // 1 km
export const MAX_RADIUS = 20000; // 20 km
