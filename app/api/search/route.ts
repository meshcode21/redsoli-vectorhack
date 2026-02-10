import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";
import { searchParamsSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    console.log("=== Search API Request Started ===");
    
    // Step 1: Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const bloodTypesParam = searchParams.get("bloodTypes");
    
    console.log("Search params received:", {
      lat: searchParams.get("lat"),
      lng: searchParams.get("lng"),
      radius: searchParams.get("radius"),
      bloodTypes: bloodTypesParam,
    });
    
    const rawParams = {
      lat: searchParams.get("lat"),
      lng: searchParams.get("lng"),
      radius: searchParams.get("radius"),
      ...(bloodTypesParam && { bloodTypes: bloodTypesParam }),
    };

    const parsed = searchParamsSchema.safeParse(rawParams);
    console.log("Schema validation result:", {
      success: parsed.success,
      errors: parsed.success ? null : parsed.error.flatten().fieldErrors,
    });

    if (!parsed.success) {
      console.error("Validation errors:", parsed.error.flatten().fieldErrors);
      return NextResponse.json(
        {
          error: "Invalid search parameters",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { lat, lng, radius, bloodTypes } = parsed.data;
    console.log("Step 1: Parameters validated ✓");

    // Step 2: Connect to database
    console.log("Step 2: Connecting to database...");
    await connectDB();
    console.log("Step 2: Database connected ✓");

    // Step 3: Ensure geospatial index exists
    console.log("Step 3: Ensuring geospatial index...");
    try {
      await Donor.collection.createIndex({ "location": "2dsphere" });
      console.log("Step 3: Geospatial index ensured ✓");
    } catch (indexError) {
      console.warn("Index creation warning:", indexError);
      // Don't fail if index already exists
    }

    // Step 4: Build the query filter
    console.log("Step 4: Building query filter...");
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

    // Optional blood types filter
    if (bloodTypes && bloodTypes.trim() !== "") {
      const bloodTypeArray = bloodTypes
        .split(",")
        .map((type: string) => type.trim())
        .filter((type: string) => type !== "");
      
      if (bloodTypeArray.length > 0) {
        filter.bloodType = { $in: bloodTypeArray };
        console.log("Step 4: Filtering by blood types:", bloodTypeArray);
      }
    } else {
      console.log("Step 4: No blood type filter, returning all types");
    }
    console.log("Step 4: Query filter built ✓");

    // Step 5: Execute query
    console.log("Step 5: Executing database query...");
    console.log("Query filter:", JSON.stringify(filter, null, 2));
    
    const donors = await Donor.find(filter)
      .select(
        "name email bloodType phone isAvailable lastDonationDate location",
      )
      .limit(50)
      .lean()
      .exec();

    console.log("Step 5: Query executed ✓");
    console.log(`Step 5: Found ${donors.length} donors`);

    return NextResponse.json({
      donors,
      count: donors.length,
    });
  } catch (error) {
    console.error("=== Search API Error ===");
    console.error("Error message:", error instanceof Error ? error.message : String(error));
    console.error("Error type:", error instanceof Error ? error.constructor.name : typeof error);
    if (error instanceof Error) {
      console.error("Error stack:", error.stack);
    }
    
    return NextResponse.json(
      { 
        error: "Internal server error", 
        details: error instanceof Error ? error.message : "Unknown error",
      },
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
Usage: GET /api/search?lat=28.2096&lng=83.9856&radius=5000&bloodTypes=O+,A+
 */
