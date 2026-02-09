import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface AlertEmailParams {
  to: string;
  donorName: string;
  bloodType: string;
  urgency: "normal" | "urgent" | "emergency";
  message?: string;
}

/**
 * Send an alert email to a donor requesting blood donation.
 * Returns the message info on success, or throws on failure.
 */
export async function sendAlertEmail({
  to,
  donorName,
  bloodType,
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
    from: `"Redsoil Blood Bank" <${process.env.ALERT_FROM_EMAIL || "alerts@redsoil.np"}>`,
    to,
    subject: `${urgencyLabel} — Blood Donation Request (${bloodType})`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Redsoil — Blood Donation Alert</h2>
        <p>Dear <strong>${donorName}</strong>,</p>
        <p>A hospital in Pokhara urgently needs <strong>${bloodType}</strong> blood.</p>
        <p><strong>Priority:</strong> ${urgencyLabel}</p>
        ${message ? `<p><strong>Message:</strong> ${message}</p>` : ""}
        <hr style="border-color: #e5e7eb;" />
        <p style="color: #6b7280; font-size: 14px;">
          This is an automated alert from Redsoil Blood Donation Platform.
          If you are available, please contact your nearest hospital.
        </p>
      </div>
    `,
  });

  return info;
}
