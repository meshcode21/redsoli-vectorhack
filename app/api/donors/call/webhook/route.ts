import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { connectDB } from "@/lib/db";
import { model } from "mongoose";
import { CallLog } from "@/models/CallLog";

// Removed schema definition and model creation as CallLog is imported directly

export async function POST(req: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    const body = await req.text();
    const params = new URLSearchParams(body);

    const callSid = params.get("CallSid");
    const callStatus = params.get("CallStatus");
    const duration = params.get("CallDuration");

    // Update call status in DB
    await CallLog.updateOne(
      { twilioCallSid: callSid },
      {
        $set: {
          status: callStatus,
          duration: parseInt(duration || "0"),
          updatedAt: new Date(),
        },
      }
    );

    // Return TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say("Thank you for calling. Goodbye.");

    return new NextResponse(twiml.toString(), {
      headers: { "Content-Type": "application/xml" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}