"use server"

import {redirect} from "next/navigation";
import {headers} from "next/headers";
import {auth} from "@/lib/auth/auth";

export const requireAuth = async (url?: string) => {
    const headersList = await headers();
    const session = await auth.api.getSession({
        headers: headersList
    })

    console.log("Count test 1")
    if (!session && url) {
        const params = new URLSearchParams(url.split("?")[1] ?? "");
        if (params.has("invite")) {
            redirect(`/sign-in?redirectTo=${encodeURIComponent(url)}`);
        }
    }

    if (!session) redirect("/sign-in");

    const organizations = await auth.api.listOrganizations({
        headers: headersList
    })

    const userEmail = session?.user.email;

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
        if (session?.user.userRole === "admin") {
            return redirect("/onboarding");
        } else {
            return redirect("/onboarding/no-organization");
        }
    }

    return session;
}


export const requireNoAuth = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (session) redirect("/");

    return session;
}