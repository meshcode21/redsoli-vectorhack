/**
app/api/alert/route.ts
Send an email alert to a donor requesting blood donation.
POST /api/alert
Body: { recipientEmail, donorName, bloodType, urgency, message? }
 */

import { NextRequest, NextResponse } from "next/server";
import { alertSchema } from "@/lib/validations";
import { sendAlertEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = alertSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { recipientEmail, donorName, bloodType, urgency, message } =
      parsed.data;

    const info = await sendAlertEmail({
      to: recipientEmail,
      donorName,
      bloodType,
      urgency,
      message,
    });

    return NextResponse.json({
      message: "Alert sent successfully",
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Alert email error:", error);
    return NextResponse.json(
      { error: "Failed to send alert email" },
      { status: 500 },
    );
  }
}
