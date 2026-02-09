/**
 * app/api/seed/route.ts
 * DEV ONLY — Seed the database with test donors and organizations.
 * Usage: GET /api/seed
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor, Organization, User } from "@/models/User";
import { BLOOD_TYPES, POKHARA_COORDS } from "@/lib/constants";
import bcrypt from "bcryptjs";

/** Generate a random coordinate near Pokhara (within ~10km) */
function randomNearby(center: { lat: number; lng: number }, spreadKm = 10) {
  // ~0.009 degrees ≈ 1km at this latitude
  const degPerKm = 0.009;
  const spread = degPerKm * spreadKm;
  return {
    lat: center.lat + (Math.random() - 0.5) * spread,
    lng: center.lng + (Math.random() - 0.5) * spread,
  };
}

const NAMES = [
  "Ram Bahadur Gurung",
  "Sita Tamang",
  "Bikash Shrestha",
  "Anita Poudel",
  "Sunil Thapa",
  "Kamala Rai",
  "Deepak Magar",
  "Sarita Adhikari",
  "Rajesh Bhandari",
  "Mina Karki",
  "Prakash Lamichhane",
  "Gita Sharma",
  "Arjun Regmi",
  "Bindu Pandit",
  "Hari KC",
  "Parbati Ghimire",
  "Santosh Acharya",
  "Nirmala Basnet",
  "Kiran Oli",
  "Saraswati Dhakal",
  "Bibek Joshi",
  "Laxmi Subedi",
  "Manoj Bhattarai",
  "Puja Sapkota",
  "Rajan Neupane",
];

const HOSPITALS = [
  {
    name: "Admin - Western Regional Hospital",
    orgName: "Western Regional Hospital",
    lat: 28.2096,
    lng: 83.9856,
  },
  {
    name: "Admin - Manipal Teaching Hospital",
    orgName: "Manipal Teaching Hospital",
    lat: 28.2293,
    lng: 83.9918,
  },
  {
    name: "Admin - Gandaki Medical College",
    orgName: "Gandaki Medical College",
    lat: 28.1926,
    lng: 83.9742,
  },
];

export async function GET() {
  // Only allow seeding in development
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Seeding is disabled in production" },
      { status: 403 },
    );
  }

  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});

    // Hash a shared test password for all seed users
    const hashedPassword = await bcrypt.hash("password123", 10);

    // Create donors
    const donors = NAMES.map((name, i) => {
      const coords = randomNearby(POKHARA_COORDS);
      return {
        name,
        email: `donor${i + 1}@redsoil.test`,
        password: hashedPassword,
        phone: `+977-98${String(41000000 + i).padStart(8, "0")}`,
        role: "donor" as const,
        bloodType: BLOOD_TYPES[i % BLOOD_TYPES.length],
        isAvailable: Math.random() > 0.2, // 80% available
        lastDonationDate:
          Math.random() > 0.5
            ? new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000)
            : undefined,
        location: {
          type: "Point" as const,
          coordinates: [coords.lng, coords.lat], // GeoJSON: [lng, lat]
        },
      };
    });

    const createdDonors = await Donor.insertMany(donors);

    // Create organizations (hospitals)
    const orgs = HOSPITALS.map((h, i) => ({
      name: h.name,
      email: `org${i + 1}@redsoil.test`,
      password: hashedPassword,
      phone: `+977-061-${520000 + i}`,
      role: "organization" as const,
      orgName: h.orgName,
      isPremium: i === 0, // First hospital is premium
      licenseNumber: `NPL-HOS-${2024 + i}`,
      location: {
        type: "Point" as const,
        coordinates: [h.lng, h.lat],
      },
    }));

    const createdOrgs = await Organization.insertMany(orgs);

    return NextResponse.json({
      message: "Database seeded successfully",
      donors: createdDonors.length,
      organizations: createdOrgs.length,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 },
    );
  }
}
