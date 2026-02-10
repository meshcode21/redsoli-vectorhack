import { CallLog } from "@/models/CallLog";
import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { connectDB } from "@/lib/db";
import { Donor } from "@/models/User";

// Initialize Twilio client safely
let client: any = null;

function getTwilioClient() {
  if (!client) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    
    if (!sid || !token) {
      throw new Error("Twilio credentials not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN");
    }
    
    client = twilio(sid, token);
  }
  return client;
}


export async function POST(req: NextRequest) {
  try {
    // Connect to database
    console.log("Step 1: Connecting to DB...");
    await connectDB();
    console.log("Step 1: DB connected ✓");

    // Get caller IP for rate limiting
    const callerIp = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    console.log("Step 2: Caller IP:", callerIp);

    console.log("Step 3: Parsing request body...");
    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error("Failed to parse JSON:", parseError);
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const { donorId } = body;
    console.log("Step 3: Body parsed ✓", { donorId });

    if (!donorId) {
      return NextResponse.json({ error: "donorId is required" }, { status: 400 });
    }

    // Fetch donor from DB (verify they exist & get phone)
    console.log("Step 4: Fetching donor...");
    try {
      const donor = await Donor.findById(donorId);
      console.log("Step 4: Donor fetched ✓", donor?.name);
      
      if (!donor) {
        return NextResponse.json({ error: "Donor not found" }, { status: 404 });
      }

      // Rate limiting: max 5 calls per hour per IP
      console.log("Step 5: Checking rate limit...");
      const recentCalls = await CallLog.countDocuments({
        callerIp: callerIp,
        createdAt: { $gte: new Date(Date.now() - 3600000) },
      });
      console.log("Step 5: Rate limit checked ✓", recentCalls);

      if (recentCalls >= 5) {
        return NextResponse.json(
          { error: "Too many calls. Try again later." },
          { status: 429 }
        );
      }

      // Generate unique call session ID
      const callSessionId = `call_${Date.now()}`;

      // Validate Twilio config
      console.log("Step 6: Validating Twilio config...");
      if (!process.env.TWILIO_PHONE_NUMBER) {
        console.error("TWILIO_PHONE_NUMBER not configured");
        return NextResponse.json(
          { error: "Twilio phone number not configured" },
          { status: 500 }
        );
      }
      console.log("Step 6: Twilio config validated ✓");

      // Create call via Twilio
      console.log("Step 7: Creating Twilio call...");
      const callClient = getTwilioClient();
      console.log("Call params:", {
        from: process.env.TWILIO_PHONE_NUMBER,
        to: donor.phone,
      });
      
      const call = await callClient.calls.create({
        from: process.env.TWILIO_PHONE_NUMBER,
        to: "+977" + donor.phone,
        twiml: `<Response>
          <Say language="en" voice="alice">Incoming call from patient</Say>
          <Record maxLength="3600" />
        </Response>`,
        statusCallback: `${process.env.NEXT_PUBLIC_APP_URL}/api/donors/call/webhook`,
        statusCallbackEvent: ["initiated", "completed"],
      });
      console.log("Step 7: Call created ✓", call.sid);

      // Log the call attempt
      console.log("Step 8: Logging call...");
      await CallLog.create({
        callSessionId,
        callerIp,
        donorId: donorId,
        donorPhone: donor.phone,
        twilioCallSid: call.sid,
        status: "initiated",
        duration: 0,
      });
      console.log("Step 8: Call logged ✓");

      return NextResponse.json({
        success: true,
        callSessionId,
        message: "Calling donor...",
      });
    } catch (modelError) {
      console.error("Mongoose/Database error:", modelError);
      throw modelError;
    }
  } catch (error) {
    console.error("❌ Call error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error details:", {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : undefined,
    });
    return NextResponse.json(
      { 
        error: "Failed to initiate call",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}