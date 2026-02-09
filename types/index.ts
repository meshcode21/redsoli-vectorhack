import type { BloodType } from "@/lib/constants";

// GeoJSON Point — MongoDB stores coordinates as [longitude, latitude]
export interface GeoJSONPoint {
  type: "Point";
  coordinates: [number, number]; // [lng, lat]
}

// Base user fields shared by Donor and Organization
export interface IUserBase {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: "donor" | "organization";
  location: GeoJSONPoint;
  createdAt: Date;
  updatedAt: Date;
}

// Donor-specific fields
export interface IDonor extends IUserBase {
  role: "donor";
  bloodType: BloodType;
  isAvailable: boolean;
  lastDonationDate?: Date;
}

// Organization-specific fields
export interface IOrganization extends IUserBase {
  role: "organization";
  orgName: string;
  address?: string;
  isPremium: boolean;
  licenseNumber?: string;
}

// Union type for any user
export type IUser = IDonor | IOrganization;

// Parameters for the radius search API
export interface SearchParams {
  lat: number;
  lng: number;
  radius: number; // in meters
  bloodType?: BloodType;
}

// Single donor result returned from the search API
export interface SearchResult {
  _id: string;
  name: string;
  email: string;
  bloodType: BloodType;
  phone: string;
  isAvailable: boolean;
  lastDonationDate?: string;
  location: GeoJSONPoint;
}

// Search API response shape
export interface SearchResponse {
  donors: SearchResult[];
  count: number;
}

// Payload for the email alert API
export interface AlertPayload {
  recipientEmail: string;
  donorName: string;
  bloodType: BloodType;
  urgency: "normal" | "urgent" | "emergency";
  message?: string;
}
