/**
app/api/alert/route.ts
Send an email alert to a donor requesting blood donation.
POST /api/alert
Body: { recipientEmail, donorName, bloodType, urgency, message? }
 */

import { NextRequest, NextResponse } from "next/server";
import { alertSchema } from "@/lib/validations";
import { sendAlertEmail } from "@/lib/email";
import { auth } from "@/lib/auth";
import { Organization } from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = alertSchema.safeParse(body);
    const session = await auth();
    const { user } = session as any;

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    console.log("Session is", user);

    const { recipientEmail, donorName, bloodType, urgency, message , number } =
      parsed.data;

    let Org: any = null;
    if (user?.role === "organization") {
      Org = (await Organization.findById(user.id)) as any;
      if (!Org) {
        return NextResponse.json(
          { error: "Organization not found" },
          { status: 404 },
        );
      }

      console.log("Recipient email is", recipientEmail);
      console.log("Organization points is", Org.points);

      Org.points = Number(Org.points) - 1;
      await Org.save();
    }

    if (Org && Org.points <= 0) {
      return NextResponse.json({ error: "Not enough points" }, { status: 400 });
    }

    const info = await sendAlertEmail({
      to: recipientEmail,
      donorName,
      bloodType,
      urgency,
      message,
      number,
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
