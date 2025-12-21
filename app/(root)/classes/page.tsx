import React from "react";
import ClassCards from "@/app/(root)/classes/_components/class-cards";
import AddClassWrapper from "./_components/add-class-wrapper";
import {Class} from "@/types/utils";
import {getCurrentUser} from "@/lib/server/user-authentication";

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

export default async function ClassesPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AddClassWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classesList.map((classItem) => (
                    <ClassCards key={classItem.id} classItem={classItem}/>
                ))}
            </div>
        </div>
    );
}
