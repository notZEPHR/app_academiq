import {sendEmail} from "./send-email";
import {capitalizeFirstLetter} from "@/lib/utils";

interface OrganizationInviteData {
    email: string;
    organization: { name: string };
    inviter: { name: string };
    invitation: { id: string };
}

export const sendOrganizationInviteEmail = async ({
                                                      email,
                                                      organization,
                                                      inviter,
                                                      invitation
                                                  }: OrganizationInviteData) => {

    const invitationUrl = `${process.env.BASE_URL}/api/post-auth?invitationId=${invitation.id}`;

    await sendEmail({
        from: process.env.POSTMARK_INVITE_EMAIL!,
        to: email,
        subject: `You're invited to join ${capitalizeFirstLetter(organization.name)}`,
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">You're Invited</h2>
        
          <p>Hello,</p>
          
          <p>
            You have been invited to join <strong>${capitalizeFirstLetter(organization.name)}</strong>.
          </p>
        
          <p>
            Click the button below to accept the invitation:
          </p>
        
          <div style="margin: 24px 0; text-align: center;">
            <a
              href="${invitationUrl}"
              style="
                display: inline-block;
                padding: 12px 24px;
                background-color: #6c5ce7;
                color: #ffffff;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
              "
            >
              Accept Invitation
            </a>
          </div>
        
          <p>This link will expire in 15 minutes.</p>
        
          <p>
            If you were not expecting this invitation, please log into your profile and reject the invitation and contact support.
          </p>
        
          <p style="margin-top: 24px;">
            Best regards,<br>
            Academiq Team
          </p>
        </div>

      `,
        text: `Hello,\n\n<strong>${capitalizeFirstLetter(inviter.name)}</strong> has invited you to join <strong>${capitalizeFirstLetter(organization.name)}</strong>.\n\nPlease use the link below to accept or reject:\n\n${invitationUrl}\n\nIf you were not expecting this invitation, please log into your profile and reject the invitation and contact support.\n\nBest regards,\n Academiq Team`,
    });
};
