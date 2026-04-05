import {FinanceTabs} from "./_components/finance-tabs";
import {Payment} from "@/types/utils";
import AddFinanceRecord from "./_components/add-finance-record";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const payments: Payment[] = [
    {
        id: "1",
        name: "John Doe",
        description: "Graduation",
        amount: "1500000",
        date: "2024-02-15",
        class: "7C",
        receiptKey: ""
    },
    {
        id: "2",
        name: "Jane Smith",
        description: "School Trip",
        amount: "0",
        date: "2024-02-15",
        class: "7A",
        receiptKey: ""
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
                payments={payments}
                user_role={user_role}
            />
        </div>
    );
}
