/**
 * app/api/auth/register/donor/route.ts
 * Register a new donor account.
 *
 * POST /api/auth/register/donor
 * Body: { name, email, password, phone, bloodType, location: { lat, lng } }
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";
import { donorRegisterSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = donorRegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, email, password, phone, bloodType, location } = parsed.data;

    await connectDB();

    // Check if email already exists
    const existing = await Donor.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create donor
    const donor = await Donor.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: "donor",
      bloodType,
      isAvailable: true,
      location: {
        type: "Point",
        coordinates: [location.lng, location.lat], // GeoJSON: [lng, lat]
      },
    });

    return NextResponse.json(
      {
        message: "Donor registered successfully",
        user: {
          id: donor._id,
          name: donor.name,
          email: donor.email,
          role: "donor",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Donor registration error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
