"use client";

import {useState} from "react";
import ClassCards from "@/app/(root)/classes/_components/class-cards";
import AddClassWrapper from "./_components/add-class-wrapper";
import {Class} from "@/types/utils";

const classes: Class[] = [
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
];

export default function ClassesPage() {
    const [classesList, setClassesList] = useState<Class[]>(classes);

    const handleDelete = (id: string) => {
        setClassesList(prev => prev.filter(c => c.id !== id));
        // In a real app, you would call an API to delete the class
        console.log("Deleting class with id:", id);
    };

    return (
        <div className="space-y-6">
            <AddClassWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classesList.map((classItem) => (
                    <ClassCards key={classItem.id} classItem={classItem} onDelete={handleDelete}/>
                ))}
            </div>
        </div>
    );
}
