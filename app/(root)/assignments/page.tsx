import {Assignment} from "@/types/utils";
import AssignmentCards from "@/app/(root)/assignments/_components/assignment-cards";
import AddAssignmentWrapper from "@/app/(root)/assignments/_components/add-assignment-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

const assignmentList: Assignment[] = [
    {
        id: "1",
        name: "Mathematics",
        date: "2024-02-20",
        class: "10A",
    },
    {
        id: "2",
        name: "Science Project",
        date: "2024-02-25",
        class: "10B",
    },
    {
        id: "3",
        name: "English Essay",
        date: "2024-01-30",
        class: "9A",
    },
];

export default async function AssignmentsPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AddAssignmentWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {assignmentList.map((assignmentItem) => (
                    <AssignmentCards key={assignmentItem.id} assignmentItem={assignmentItem}/>
                ))}
            </div>
        </div>
    );
}
