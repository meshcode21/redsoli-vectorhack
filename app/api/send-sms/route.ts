import { NextRequest, NextResponse } from "next/server";
import Twilio from "twilio";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { to, message } = body as { to: string; message: string };

    if (!to || !message) {
      return NextResponse.json(
        { error: "Missing 'to' or 'message' in request body" },
        { status: 400 }
      );
    }

    const client = new Twilio(
      process.env.TWILIO_SID as string,
      process.env.TWILIO_AUTH_TOKEN as string
    );

    const sms = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER as string,
      to, // Must be verified in trial account
    });

    return NextResponse.json({ success: true, sid: sms.sid });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
