import mongoose, { Schema, Document, Model } from "mongoose";
import { BLOOD_TYPES } from "@/lib/constants";

const pointSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number], 
      required: true,
    },
  },
  { _id: false },
);

//  Base User Schema 
export interface IUserDocument extends Document {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: "donor" | "organization";
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    role: {
      type: String,
      enum: ["donor", "organization"],
      required: true,
    },
    location: {
      type: pointSchema,
      required: true,
      index: "2dsphere", // Enables $near, $geoWithin queries
    },
  },
  {
    timestamps: true,
    discriminatorKey: "role",
  },
);

// Donor Discriminator
export interface IDonorDocument extends IUserDocument {
  role: "donor";
  bloodType: string;
  isAvailable: boolean;
  lastDonationDate?: Date;
}

const donorSchema = new Schema<IDonorDocument>(
  {
    bloodType: {
      type: String,
      enum: BLOOD_TYPES,
      required: true,
    },
    isAvailable: { type: Boolean, default: true },
    lastDonationDate: { type: Date },
  },
  { _id: false },
);

//  Organization Discriminator
export interface IOrgDocument extends IUserDocument {
  role: "organization";
  orgName: string;
  isPremium: boolean;
  licenseNumber?: string;
}

const orgSchema = new Schema<IOrgDocument>(
  {
    orgName: { type: String, required: true, trim: true },
    isPremium: { type: Boolean, default: false },
    licenseNumber: { type: String },
  },
  { _id: false },
);

//  Model Exports
// Prevent model re-compilation during HMR
const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", userSchema);

const Donor: Model<IDonorDocument> =
  (mongoose.models.donor as Model<IDonorDocument>) ||
  User.discriminator<IDonorDocument>("donor", donorSchema);

const Organization: Model<IOrgDocument> =
  (mongoose.models.organization as Model<IOrgDocument>) ||
  User.discriminator<IOrgDocument>("organization", orgSchema);

export { User, Donor, Organization };
