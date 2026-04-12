import {auth} from "@/lib/auth/auth";
import {NextRequest, NextResponse} from "next/server";
import {headers} from "next/headers";

export async function proxy(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    const isAuthPage = request.nextUrl.pathname.startsWith("/sign-in") ||
        request.nextUrl.pathname.startsWith("/sign-up") ||
        request.nextUrl.pathname.startsWith("/forgot-password") ||
        request.nextUrl.pathname.startsWith("/reset-password") ||
        request.nextUrl.pathname.startsWith("/otp") ||
        request.nextUrl.pathname.startsWith("/two-factor");

    const isPublicPage = request.nextUrl.pathname.startsWith("/forbidden") ||
        request.nextUrl.pathname.startsWith("/unauthorized");

    // If user is not logged in and is trying to access a protected page (not auth page and not public page)
    if (!session && !isAuthPage && !isPublicPage) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    // If user is logged in and trying to access auth pages, redirect to dashboard
    if (session && isAuthPage) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - _next/assets (static assets)
         * - favicon.ico (favicon file)
         * - (any file with an extension)
         */
        "/((?!api|_next/static|_next/image|_next/assets|favicon.ico|.*\\..*).*)",
    ],
};
