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
  address?: string;
  isPremium: {
    type: Boolean;
    default: true;
  };
  points: {
    type: Number;
    default: 100;
  };
  licenseNumber?: string;
}

const orgSchema = new Schema<IOrgDocument>(
  {
    orgName: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    isPremium: { type: Boolean, default: true },
    points: { type: Number, default: 100 },
    licenseNumber: { type: String },
  },
  { _id: false },
);

//  Model Exports
// Lazy initialization to prevent Turbopack from evaluating mongoose in browser context.
// Models are created on first access and cached for HMR reuse.
let _User: Model<IUserDocument>;
let _Donor: Model<IDonorDocument>;
let _Organization: Model<IOrgDocument>;
let _initialized = false;

function ensureModels() {
  if (_initialized) return;
  _initialized = true;

  const existing = mongoose.models ?? {};

  _User =
    (existing.User as Model<IUserDocument>) ||
    mongoose.model<IUserDocument>("User", userSchema);

  _Donor =
    (existing.donor as Model<IDonorDocument>) ||
    _User.discriminator<IDonorDocument>("donor", donorSchema);

  _Organization =
    (existing.organization as Model<IOrgDocument>) ||
    _User.discriminator<IOrgDocument>("organization", orgSchema);
}

export function getUser() {
  ensureModels();
  return _User;
}
export function getDonor() {
  ensureModels();
  return _Donor;
}
export function getOrganization() {
  ensureModels();
  return _Organization;
}

// Re-export under original names for convenience (getter objects)
// These are NOT evaluated at module load — only when a property is accessed.
export const User = new Proxy({} as Model<IUserDocument>, {
  get(_, prop, receiver) {
    ensureModels();
    const val = Reflect.get(_User, prop, _User);
    return typeof val === "function" ? val.bind(_User) : val;
  },
});

export const Donor = new Proxy({} as Model<IDonorDocument>, {
  get(_, prop, receiver) {
    ensureModels();
    const val = Reflect.get(_Donor, prop, _Donor);
    return typeof val === "function" ? val.bind(_Donor) : val;
  },
});

export const Organization = new Proxy({} as Model<IOrgDocument>, {
  get(_, prop, receiver) {
    ensureModels();
    const val = Reflect.get(_Organization, prop, _Organization);
    return typeof val === "function" ? val.bind(_Organization) : val;
  },
});
