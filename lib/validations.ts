import { z } from "zod";
import { BLOOD_TYPES } from "@/lib/constants";

const bloodTypeEnum = z.enum(BLOOD_TYPES);

export const searchParamsSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(1000).max(50000), // meters
  bloodTypes: z.string().optional(),
});

export type SearchParamsInput = z.infer<typeof searchParamsSchema>;

// Donor Creation 
export const donorSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  bloodType: bloodTypeEnum,
  isAvailable: z.boolean().default(true),
  lastDonationDate: z.string().datetime().optional(),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

export type DonorInput = z.infer<typeof donorSchema>;

// Organization Creation
export const orgSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  orgName: z.string().min(2).max(200),
  isPremium: z.boolean().default(false),
  licenseNumber: z.string().optional(),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

export type OrgInput = z.infer<typeof orgSchema>;

// Email Alert
export const alertSchema = z.object({
  recipientEmail: z.string().email(),
  donorName: z.string().min(1),
  bloodType: bloodTypeEnum,
  urgency: z.enum(["normal", "urgent", "emergency"]),
  message: z.string().max(500).optional(),
  number: z.string().min(7).max(20).optional(),
});

export type AlertInput = z.infer<typeof alertSchema>;

// Auth: Login
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Auth: Donor Registration
export const donorRegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(7, "Phone must be at least 7 digits").max(20),
  bloodType: bloodTypeEnum,
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

export type DonorRegisterInput = z.infer<typeof donorRegisterSchema>;

// Auth: Organization Registration
export const orgRegisterSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(7, "Phone must be at least 7 digits").max(20),
  orgName: z.string().min(2, "Organization name is required").max(200),
  address: z.string().min(2, "Address is required").max(300),
  licenseNumber: z.string().optional(),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

export type OrgRegisterInput = z.infer<typeof orgRegisterSchema>;