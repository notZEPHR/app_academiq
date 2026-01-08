import React from 'react'
import AddOrganizationForm from "@/app/onboarding/_components/add-organization-form";
import {auth} from "@/lib/auth/auth";
import {redirect} from "next/navigation";
import {headers} from "next/headers";

const OnboardingPage = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    })
    if (!session) redirect("/sign-in");

    return (
        <div className="auth-form">
            <AddOrganizationForm
                className="shadow-lg bg-card"
            />
        </div>
    )
}
export default OnboardingPage
