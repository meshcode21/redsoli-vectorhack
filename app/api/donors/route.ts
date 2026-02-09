// CRUD operations for donors — used for testing and admin purposes.

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";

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
