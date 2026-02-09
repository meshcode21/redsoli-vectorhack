/**
 * app/api/donors/[id]/route.ts
 * GET — Fetch a single donor's profile.
 */

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    await connectDB();

    const donor = await Donor.findById(id).select("-password");

    if (!donor) {
      return NextResponse.json({ error: "Donor not found" }, { status: 404 });
    }

    return NextResponse.json({ donor });
  } catch (error) {
    console.error("Donor fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch donor" },
      { status: 500 },
    );
  }
}
