import ResultsTableWrapper from "./_components/results-table-wrapper";
import {Result} from "@/types/utils";
import {getCurrentUser} from "@/lib/server/user-authentication";

const data: Result[] = [
    {
        id: "1",
        class: "7A",
        exam: "Midterm",
        students: "20",
        score: "88%",
        grade: "A",
    },

    {
        id: "2",
        class: "7B",
        exam: "Midterm",
        students: "12",
        score: "68%",
        grade: "C",
    },

    {
        id: "3",
        class: "7C",
        exam: "Midterm",
        students: "32",
        score: "31%",
        grade: "F",
    },

    {
        id: "4",
        class: "7D",
        exam: "Midterm",
        students: "25",
        score: "72%",
        grade: "B",
    },

    {
        id: "5",
        class: "6A",
        exam: "Midterm",
        students: "36",
        score: "78%",
        grade: "B",
    },

    {
        id: "6",
        class: "6B",
        exam: "Midterm",
        students: "10",
        score: "63%",
        grade: "C",
    },

    {
        id: "7",
        class: "6C",
        exam: "Midterm",
        students: "18",
        score: "85%",
        grade: "A",
    },

    {
        id: "8",
        class: "6D",
        exam: "Midterm",
        students: "70",
        score: "58%",
        grade: "D",
    },
];

export default async function ResultsPage() {
    const session = await getCurrentUser()

    return (
        <ResultsTableWrapper data={data}/>
    );
}
