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
    return (
        <div className="space-y-6">
            <AddClassWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classes.map((classItem) => (
                    <ClassCards key={classItem.id} classItem={classItem}/>
                ))}
            </div>
        </div>
    );
}
