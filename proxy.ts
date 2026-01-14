import {NextRequest, NextResponse} from "next/server";
import {headers} from "next/headers";
import {auth} from "@/lib/auth/auth";

export async function proxy(request: NextRequest) {
    const headersList = await headers();
    const session = await auth.api.getSession({
        headers: headersList
    });


    if (!session) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    const userEmail = session?.user.email;

    const organizations = await auth.api.listOrganizations({
        headers: headersList
    })

    const invitationsResponse = await auth.api.listUserInvitations({
        headers: headersList,
        query: {email: userEmail},
    })

    // Handle both array and object responses
    const invitations = Array.isArray(invitationsResponse) 
        ? invitationsResponse 
        : ((invitationsResponse as any)?.data || (invitationsResponse as any)?.invitations || []);

    const pendingInvitations = invitations.filter((invitation: any) => invitation.status === "pending")

    if (organizations.length === 0 && pendingInvitations.length === 0) {
        if (session.user.userRole === "admin") {
            return NextResponse.redirect(new URL("/onboarding", request.url));
        } else {
            return NextResponse.redirect(new URL("/onboarding/no-organization", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/"],
};