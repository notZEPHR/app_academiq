import {FinanceTabs} from "./_components/finance-tabs";
import {Expense, Fee, Payment, Revenue, Salary} from "@/types/utils";
import AddFinanceRecord from "./_components/add-finance-record";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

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
const payments: Payment[] = [
    {
        id: "1",
        name: "John Doe",
        description: "Graduation",
        amount: "1500000",
        date: "2024-02-15",
        class: "7C",
        status: "paid",
    },
    {
        id: "2",
        name: "Jane Smith",
        description: "School Trip",
        amount: "0",
        date: "2024-02-15",
        class: "7A",
        status: "unpaid",
    },
];

export default async function FinancePage() {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {(user_role === "admin" || user_role === "accountant") ? (
                            "Finance & Fees"
                        ) : (
                            "Fees & Payments"
                        )}
                    </h1>
                    <p className="text-muted-foreground">
                        {(user_role === "admin" || user_role === "accountant") ? (
                            "Manage fees, payments, and financial records"
                        ) : (
                            "Keep track of paid and unpaid fees"
                        )}
                    </p>
                </div>
                {(user_role === "admin" || user_role === "accountant") && (
                    <AddFinanceRecord/>
                )}
            </div>

            <FinanceTabs
                revenue={revenue}
                expenses={expenses}
                salaries={salaries}
                payments={payments}
                user_role={user_role}
                fees={fees}
            />
        </div>
    );
}
