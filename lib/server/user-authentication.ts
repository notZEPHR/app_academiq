"use server"

import {redirect} from "next/navigation";
import {headers} from "next/headers";
import {auth} from "@/lib/auth/auth";

export const getCurrentUser = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session) redirect("/sign-in");

    return session;
}
