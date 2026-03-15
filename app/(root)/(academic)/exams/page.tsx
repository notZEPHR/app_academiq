import AddExamWrapper from "./_components/add-exam-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import React from "react";
import {Role} from "@/lib/sidebar-data";
import ExamCardsWrapper from "@/app/(root)/(academic)/exams/_components/exam-cards-wrapper";

export default async function ExamsPage() {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Exams</h1>
                    <p className="text-muted-foreground">
                        {user_role === "admin" ? (
                            "Manage and schedule examinations"
                        ) : (
                            "Stay updated with the school exam schedule"
                        )}
                    </p>
                </div>
                {(user_role === "admin" || user_role === "secretary") && (
                    <AddExamWrapper/>
                )}
            </div>
            <ExamCardsWrapper user_role={user_role}/>
        </div>
    );
}
