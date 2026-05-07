import {sendEmail} from "./send-email";

interface EmailChangeData {
    user: { email: string; name: string };
    url: string;
    newEmail: string;
    token: string;
}

export const sendEmailChangeConfirmation = async ({user, url, newEmail, token}: EmailChangeData) => {
    await sendEmail({
        from: process.env.POSTMARK_AUTH_EMAIL!,
        to: user.email,
        subject: "Confirm your email change",
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Confirm Email Change</h2>
        
          <p>Hello ${user.name},</p>
        
          <p>We received a request to change the email address associated with your account to:
           </p>
        
          <div style="font-weight: bold; color: #4b3bbf">
            ${newEmail}
          </div>
        
          <p>If this was you, please confirm the change by clicking the button below:</p>
        
          <div style="margin: 24px 0; text-align: center;">
            <a
              href="${url}?token=${token}"
              style="
                background-color: #4b3bbf;
                color: #ffffff;
                padding: 12px 24px;
                text-decoration: none;
                font-weight: bold;
                border-radius: 6px;
                display: inline-block;
              "
            >
              Confirm Email Change
            </a>
          </div>
            
          <p>
            This link will expire in 15 minutes.
          </p>
          
          <p>
            If you did not request this change, you can safely ignore this email.
            Your email address will remain unchanged.
          </p>
        
          <p style="margin-top: 24px;">
            Best regards,<br>
            Academiq Team
          </p>
        </div>

      `,
        text: `Hello,\n\nWe receive a request to change the email address associated with your account to:\n\n${newEmail}\n\nIf this was you, please confirm the change using the link below:\n\n${url}?token${token}\n\nThis link will expire in 15 minutes.\n\nIf you didn't request this change, please ignore this email. Your email address will remain unchanged\n\nBest regards,\nAcademiq Team`,
    });
};
