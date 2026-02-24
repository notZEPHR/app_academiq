import React from "react";
import AddClassWrapper from "./_components/add-class-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ClassCardsWrapper from "./_components/class-cards-wrapper";

export default async function ClassesPage() {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
                    <p className="text-muted-foreground">
                        {(user_role === "admin" || user_role === "secretary") && "Manage all classes"}
                        {user_role === "parent" && "Your children's classes"}
                        {user_role === "teacher" && "Keep track of your classes"}
                    </p>
                </div>
                {user_role === "admin" && (
                    <AddClassWrapper/>
                )}
            </div>
            <ClassCardsWrapper user_role={user_role}/>
        </div>
    );
}
