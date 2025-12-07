"use client";

import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import ClassCards from "@/app/(root)/classes/_components/class-cards";

const classes = [
    {
        id: 1,
        name: "10A",
        students: 32,
        teacher: "Dr. Sarah Williams",
        subject: "Mathematics",
    },
    {
        id: 2,
        name: "10B",
        students: 28,
        teacher: "Mr. Michael Brown",
        subject: "Science",
    },
    {
        id: 3,
        name: "9A",
        students: 30,
        teacher: "Ms. Emily Davis",
        subject: "English",
    },
];

export default function ClassesPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
                    <p className="text-muted-foreground">Manage all classes and grades</p>
                </div>
                <Button>
                    <Plus className="mr-2 h-4 w-4"/>
                    Add Class
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classes.map((classItem) => (
                    <ClassCards key={classItem.id} classItem={classItem}/>
                ))}
            </div>
        </div>
    );
}
