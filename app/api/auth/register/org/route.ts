/**
 * app/api/auth/register/org/route.ts
 * Register a new organization (hospital / blood bank) account.
 *
 * POST /api/auth/register/org
 * Body: { orgName, email, password, phone, address, location: { lat, lng } }
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { Organization } from "@/models/User";
import { orgRegisterSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = orgRegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { orgName, email, password, phone, address, location } = parsed.data;

    await connectDB();

    // Check if email already exists
    const existing = await Organization.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email already exists" },
        { status: 409 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create organization
    const org = await Organization.create({
      name: orgName,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: "organization",
      orgName,
      address,
      isPremium: false,
      location: {
        type: "Point",
        coordinates: [location.lng, location.lat], // GeoJSON: [lng, lat]
      },
    });

    return NextResponse.json(
      {
        message: "Organization registered successfully",
        user: {
          id: org._id,
          name: org.orgName,
          email: org.email,
          role: "organization",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Organization registration error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
