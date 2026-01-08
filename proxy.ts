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

    const organizations = await auth.api.listOrganizations({
        headers: headersList
    })

    if (session && !organizations.length) {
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