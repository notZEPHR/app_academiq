import {sendEmail} from "./send-email";

interface PasswordResetData {
    user: { email: string; name: string };
    url: string;
}

export const sendPasswordResetEmail = async ({user, url}: PasswordResetData) => {
    await sendEmail({
        from: process.env.POSTMARK_AUTH_EMAIL!,
        to: user.email,
        subject: "Reset your password",
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Reset Your Password</h2>
        
          <p>Hello ${user.name},</p>
        
          <p>We received a request to reset the password for your account.
            Click the button below to proceed:
           </p>
        
          <div style="margin: 24px 0; text-align: center;">
            <a
              href="${url}"
              style="
                background-color: #28a745;
                color: #ffffff;
                padding: 12px 24px;
                text-decoration: none;
                font-weight: bold;
                border-radius: 6px;
                display: inline-block;
              "
            >
              Reset Password
            </a>
          </div>
        
          <p>This link will expire in 15 minutes.</p>
        
          <p>
            If you did not request a password reset, you can safely ignore this email.
            Your account will remain secure.
          </p>
        
          <p style="margin-top: 24px;">
            Best regards,<br>
            Academiq Team
          </p>
        </div>

      `,
        text: `Hello,\n\nWe receive a request to reset the password for your account.\n\nPlease use the link below to reset your password:\n\n${url}\n\nIf you didn't request a password reset, please ignore this email.\n\nThis link will expire in 15 minutes.\n\nBest regards,\nAcademiq Team`,
    });
};
