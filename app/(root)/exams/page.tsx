import ExamCards from "./_components/exam-cards";
import {Exam} from "@/types/utils";
import AddExamWrapper from "./_components/add-exam-wrapper";

const exams: Exam[] = [
    {
        id: "1",
        name: "Mathematics Midterm",
        date: "2024-02-15",
        class: "10A",
        status: "upcoming",
    },
    {
        id: "2",
        name: "Science Final",
        date: "2024-02-20",
        class: "10B",
        status: "upcoming",
    },
    {
        id: "3",
        name: "English Quiz",
        date: "2024-01-10",
        class: "9A",
        status: "inProgress",
    },
];

export default function ExamsPage() {
    return (
        <div className="space-y-6">
            <AddExamWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {exams.map((examItem) => (
                    <ExamCards key={examItem.id} examItem={examItem}/>
                ))}
            </div>
        </div>
    );
}
