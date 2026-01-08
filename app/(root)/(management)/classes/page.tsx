import React from "react";
import ClassCards from "./_components/class-cards";
import AddClassWrapper from "./_components/add-class-wrapper";
import {Class} from "@/types/utils";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const classesList: Class[] = [
    {
        id: "1",
        name: "10A",
        students: "32",
        teacher: "Dr. Sarah Williams",
        department: "General",
    },
    {
        id: "2",
        name: "10B",
        students: "28",
        teacher: "Mr. Michael Brown",
        department: "Science",
    },
    {
        id: "3",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "4",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "5",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "6",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "7",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "8",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "9",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
    {
        id: "10",
        name: "9A",
        students: "30",
        teacher: "Ms. Emily Davis",
        department: "Arts",
    },
];
const childrenClasses: Class[] = [
    {
        id: "1",
        name: "10A",
        students: "32",
        teacher: "Dr. Sarah Williams",
        department: "General",
    },
    {
        id: "2",
        name: "10B",
        students: "28",
        teacher: "Mr. Michael Brown",
        department: "Science",
    },
];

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
                        {(user_role === "admin" || user_role === "secretary")
                            ? "Manage all classes and grades"
                            : user_role === "parent"
                                ? "Your children's classes"
                                : "Keep track on your classes"
                        }
                    </p>
                </div>
                {user_role === "admin" && (
                    <AddClassWrapper/>
                )}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {(user_role === "admin" || user_role === "secretary") ? (
                    classesList.map((classItem) => (
                        <ClassCards key={classItem.id} classItem={classItem} user_role={user_role}/>
                    ))
                ) : (
                    childrenClasses.map((classItem) => (
                        <ClassCards key={classItem.id} classItem={classItem}/>
                    ))
                )}
            </div>
        </div>
    );
}
