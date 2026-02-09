export interface GeoJSONPoint {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  isAvailable: boolean;
  lastDonationDate?: string;
  location: GeoJSONPoint;
}

export interface Organization {
  _id: string;
  name: string;
  email: string;
  phone: string;
  orgName: string;
  address?: string;
  isPremium: boolean;
  location: GeoJSONPoint;
}

export interface SearchResponse {
  donors: Donor[];
  count: number;
}
