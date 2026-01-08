"use server"

import {redirect} from "next/navigation";
import {headers} from "next/headers";
import {auth} from "@/lib/auth/auth";
import {cache} from "react";
import {Route} from "next";

export const requireAuth = cache(async () => {
    const headersList = await headers();
    const [session, organizations] = await Promise.all([
        auth.api.getSession({
            headers: headersList
        }),
        auth.api.listOrganizations({
            headers: headersList
        }),
    ])

    if (!session) redirect("/sign-in");

    if (!organizations.length) {
        if (session.user.userRole === "admin") {
            redirect("/onboarding" as Route)
        } else {
            redirect("/onboarding/no-organization" as Route);
        }
    }

    return session;
})


export const requireNoAuth = cache(async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (session) redirect("/");

    return session;
})