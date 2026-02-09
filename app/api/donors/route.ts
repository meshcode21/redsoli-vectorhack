// CRUD operations for donors — used for testing and admin purposes.

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";
import { donorSchema } from "@/lib/validations";

// GET — List all donors 
export async function GET() {
  try {
    await connectDB();
    const donors = await Donor.find()
      .select(
        "name email phone bloodType isAvailable lastDonationDate location",
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ donors, count: donors.length });
  } catch (error) {
    console.error("GET /api/donors error:", error);
    return NextResponse.json(
      { error: "Failed to fetch donors" },
      { status: 500 },
    );
  }
}

// POST — Create a new donor 
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = donorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const {
      name,
      email,
      phone,
      bloodType,
      isAvailable,
      lastDonationDate,
      location,
    } = parsed.data;

    await connectDB();

    const donor = await Donor.create({
      name,
      email,
      phone,
      role: "donor",
      bloodType,
      isAvailable,
      lastDonationDate: lastDonationDate
        ? new Date(lastDonationDate)
        : undefined,
      location: {
        type: "Point",
        coordinates: [location.lng, location.lat], // GeoJSON: [lng, lat]
      },
    });

    return NextResponse.json({ donor }, { status: 201 });
  } catch (error) {
    console.error("POST /api/donors error:", error);

    // Handle duplicate email
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code: number }).code === 11000
    ) {
      return NextResponse.json(
        { error: "A donor with this email already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Failed to create donor" },
      { status: 500 },
    );
  }
}
