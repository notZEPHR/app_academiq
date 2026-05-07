import {sendEmail} from "./send-email";

interface WelcomeEmailData {
    user: { email: string; name: string };
}

export const sendWelcomeEmail = async ({user}: WelcomeEmailData) => {
    await sendEmail({
        from: process.env.POSTMARK_WELCOME_EMAIL!,
        to: user.email,
        subject: "Welcome to Academiq!",
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Academiq</h2>
        
          <p>Hello ${user.name},</p>
        
          <p>
            We're excited to have you on board. Your account has been successfully created,
            and you can now start exploring everything Academiq has to offer.
          </p>
           
          <p>
              If you ever need help getting started, managing your account, or have any questions,
              we’re here to help.
          </p>
           
          <p style="margin-top: 24px;">
              Welcome once again, and we’re glad you’re with us 🚀
          </p>                
          <p style="margin-top: 24px;">
            Best regards,<br>
            Academiq Team
          </p>
        </div>

      `,
        text: `Hello ${user.name},\n\nWelcome to Academiq! \n\nYour account has been successfully created, and you can now start using the platform.\n\nIf you have any questions or need assistance, feel free to reach out - we're happy to help.\n\nBest regards,\nAcademiq Team`,
    });
};
