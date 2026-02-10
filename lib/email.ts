import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user:process.env.SMTP_USER,
    pass:process.env.SMTP_PASS,
}})

interface AlertEmailParams {
  to: string;
  donorName: string;
  bloodType: string;
  urgency: "normal" | "urgent" | "emergency";
  message?: string;
  number?: string;
}

/**
 * Send an alert email to a donor requesting blood donation.
 * Returns the message info on success, or throws on failure.
 */
export async function sendAlertEmail({
  to,
  donorName,
  bloodType,
  number,
  urgency,
  message,
}: AlertEmailParams) {
  const urgencyLabel =
    urgency === "emergency"
      ? "🚨 EMERGENCY"
      : urgency === "urgent"
        ? "⚠️ URGENT"
        : "ℹ️ Normal";

 const info = await transporter.sendMail({
  from: `"Redsoil Blood" <${process.env.SENDER_EMAIL}>`,
  to,
  subject: `Blood Donation Request – ${bloodType} Needed`,

  headers: {
    "X-Mailer": "Redsoil Mailer",
    "X-Priority": "3",
  },

  text: `
Hello ${donorName},

There is an urgent need for ${bloodType} blood.

Priority: ${urgencyLabel}

${message ? `Message: ${message}` : ""}

This is an automated alert from Redsoil Blood Donation Platform.
You are receiving this email because you registered as a donor.

Regards,
Redsoil Team
`,

  html: `
  <div style="font-family: sans-serif; max-width:600px; margin:0 auto;">
    <h2 style="color:#dc2626;">Redsoil — Blood Donation Alert</h2>

    <p>Dear <strong>${donorName}</strong>,</p>

    <p>There is an urgent need for <strong>${bloodType}</strong> blood.</p>

    <p><strong>Priority:</strong> ${urgencyLabel}</p>

    ${message ? `<p><strong>Message:</strong> ${message}</p>` : ""}
    ${number ? `<p><strong>Phone:</strong> ${number}</p>` : ""}

    <hr />

    <p style="color:#6b7280;font-size:14px;">
      You are receiving this email because you registered as a donor on Redsoil.
      You can manage your notification preferences in your account.
    </p>
  </div>
  `,
});


  return info;
}
