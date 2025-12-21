import {FinanceTabs} from "@/app/(root)/finance/_components/finance-tabs";
import {Expense, Fee, Revenue, Salary} from "@/types/utils";
import AddFinanceRecord from "@/app/(root)/finance/_components/add-finance-record";
import {getCurrentUser} from "@/lib/server/user-authentication";

const revenue: Revenue[] = [
    {
        id: "1",
        name: "Fees",
        amount: "3000000",
    },
    {
        id: "2",
        name: "Investments",
        amount: "5700000",
    },
];
const fees: Fee[] = [
    {
        id: "1",
        name: "John Doe",
        amount: "1500000",
        date: "2024-02-15",
        class: "7C",
        status: "paid",
    },
    {
        id: "2",
        name: "Jane Smith",
        amount: "0",
        date: "2024-02-15",
        class: "7A",
        status: "unpaid",
    },
    {
        id: "3",
        name: "Bob Johnson",
        amount: "1500000",
        date: "2024-02-15",
        class: "7B",
        status: "paid",
    },
    {
        id: "4",
        name: "Rachel Matthew",
        amount: "1000000",
        date: "2024-02-15",
        class: "7A",
        status: "partial",
    },
];
const salaries: Salary[] = [
    {
        id: "1",
        name: "Somoye Ligombela",
        amount: "1500000",
        date: "2024-02-15",
        category: "Teaching"
    },
    {
        id: "2",
        name: "Nishai Kitwango",
        amount: "1200000",
        date: "2024-02-15",
        category: "Non-Teaching"
    },
    {
        id: "3",
        name: "Kasheshe Balaa",
        amount: "300000",
        date: "2024-02-15",
        category: "Non-Teaching"
    },
];
const expenses: Expense[] = [
    {
        id: "1",
        name: "Salaries",
        amount: "3000000",
        date: "2024-02-15",
    },
    {
        id: "2",
        name: "New Uniforms",
        amount: "10107000",
        date: "2024-03-10",
    },
    {
        id: "3",
        name: "Groceries for Food",
        amount: "462500",
        date: "2024-01-10",
    },
];

export default async function FinancePage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AddFinanceRecord/>

            <FinanceTabs revenue={revenue} expenses={expenses} salaries={salaries} fees={fees}/>
        </div>
    );
}
