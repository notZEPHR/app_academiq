import ExamCards from "./_components/exam-cards";
import {Exam} from "@/types/utils";
import AddExamWrapper from "./_components/add-exam-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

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
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AddExamWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {examsList.map((examItem) => (
                    <ExamCards key={examItem.id} examItem={examItem}/>
                ))}
            </div>
        </div>
    );
}
