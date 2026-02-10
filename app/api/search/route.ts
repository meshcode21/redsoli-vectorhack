import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";
import { searchParamsSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const rawParams = {
      lat: searchParams.get("lat"),
      lng: searchParams.get("lng"),
      radius: searchParams.get("radius"),
      bloodType: searchParams.get("bloodType") || undefined,
    };

    const parsed = searchParamsSchema.safeParse(rawParams);
    console.log(parsed);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid search parameters",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { lat, lng, radius, bloodType } = parsed.data;

    await connectDB();

    // Build the query filter
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {
      isAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [lng, lat], // GeoJSON order: [longitude, latitude]
          },
          $maxDistance: radius, // meters
        },
      },
    };

    // Optional blood type filter
    if (bloodType) {
      filter.bloodType = bloodType;
    }

    // Execute query — select only needed fields for performance
    const donors = await Donor.find(filter)
      .select(
        "name email bloodType phone isAvailable lastDonationDate location",
      )
      .limit(50)
      .lean();

    return NextResponse.json({
      donors,
      count: donors.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// Docs
/**
 app/api/search/route.ts
 Radius search for blood donors near a given location.

 How $near works:
MongoDB's `$near` operator returns documents sorted by distance from a
GeoJSON point. Combined with `$maxDistance` (in meters for 2dsphere indexes),
 it performs a radius search. The 2dsphere index on the `location` field
 enables this query to be fast even with thousands of documents.
IMPORTANT: GeoJSON coordinates are [longitude, latitude], NOT [lat, lng].
Usage: GET /api/search?lat=28.2096&lng=83.9856&radius=5000&bloodType=O+
 */
