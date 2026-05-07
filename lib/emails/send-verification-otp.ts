import {sendEmail} from "./send-email";

interface EmailVerificationData {
    email: string;
    otp: string;
}

export const sendVerificationOTP = async ({email, otp}: EmailVerificationData) => {
    await sendEmail({
        from: process.env.POSTMARK_AUTH_EMAIL!,
        to: email,
        subject: "Verify your email address",
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Your One-Time Passcode</h2>
        
          <p>Hello There,</p>
        
          <p>Use the one-time passcode below to continue:</p>
        
          <div style="
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 8px;
            padding: 12px 0;
            color: #6c5ce7;
          ">
            ${otp}
          </div>
        
          <p>This code will expire in 5 minutes.</p>
        
          <p>If you didn&#39;t request this code, you can safely ignore this email.</p>
        
          <p style="margin-top: 24px;">
            Best regards,<br>
            Academiq Team
          </p>
        </div>

      `,
        text: `Hello,\n\nThank you for signing up! Please verify your email address using this code: ${otp}\n\nIf you didn't create an account, please ignore this email.\n\nBest regards,\nAcademiq Team`,
    });
};