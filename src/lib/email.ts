import { Resend } from "resend";
import { getAppUrl, isEmailConfigured } from "./env";

export interface EmailSendResult {
  sent: boolean;
  mode: "resend" | "fallback_logged";
  previewUrl?: string;
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  previewUrl?: string;
}): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    console.info(
      `[VocaVerse Email Fallback] To=${params.to} Subject="${params.subject}"${
        params.previewUrl ? ` Link=${params.previewUrl}` : ""
      }`
    );
    return {
      sent: false,
      mode: "fallback_logged",
      previewUrl: params.previewUrl,
    };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.RESEND_FROM_EMAIL || "VocaVerse <noreply@vocaverse.app>";
    await resend.emails.send({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    return { sent: true, mode: "resend" };
  } catch (err) {
    console.error("[VocaVerse Email Error]", err);
    return {
      sent: false,
      mode: "fallback_logged",
      previewUrl: params.previewUrl,
    };
  }
}

export async function sendVerificationEmail(to: string, token: string, name: string) {
  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  return sendTransactionalEmail({
    to,
    subject: "Verify your VocaVerse account",
    previewUrl: verifyUrl,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border-radius:16px;background:#f8fbff;border:1px solid #dbeafe;">
        <h2 style="color:#145ef5;">Welcome to VocaVerse, ${name}!</h2>
        <p>Click the button below to verify your email address and unlock your immersive language room.</p>
        <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#145ef5;color:#fff;border-radius:12px;text-decoration:none;font-weight:700;">Verify Email</a>
        <p style="margin-top:16px;font-size:12px;color:#64748b;">Or open: ${verifyUrl}</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  return sendTransactionalEmail({
    to,
    subject: "Reset your VocaVerse password",
    previewUrl: resetUrl,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border-radius:16px;background:#f8fbff;border:1px solid #dbeafe;">
        <h2 style="color:#145ef5;">Reset your VocaVerse password</h2>
        <p>We received a request to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#145ef5;color:#fff;border-radius:12px;text-decoration:none;font-weight:700;">Reset Password</a>
        <p style="margin-top:16px;font-size:12px;color:#64748b;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}
