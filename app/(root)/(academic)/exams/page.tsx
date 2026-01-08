import ExamCards from "./_components/exam-cards";
import {Exam} from "@/types/utils";
import AddExamWrapper from "./_components/add-exam-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import React from "react";
import {Role} from "@/lib/sidebar-data";

const examsList: Exam[] = [
    {
        id: "1",
        name: "Midterms",
        date: "2024-02-15",
        class: "10A",
        status: "upcoming",
    },
    {
        id: "2",
        name: "NECTA",
        date: "2024-02-20",
        class: "10B",
        status: "upcoming",
    },
    {
        id: "3",
        name: "Quiz",
        date: "2024-01-10",
        class: "9A",
        status: "inProgress",
    },
];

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
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {examsList.map((examItem) => (
                    <ExamCards key={examItem.id} examItem={examItem} user_role={user_role}/>
                ))}
            </div>
        </div>
    );
}
