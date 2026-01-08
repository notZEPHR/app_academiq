"use client"

import React from 'react'
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {CircleDollarSign, DollarSign, GraduationCap, HandCoins} from "lucide-react";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Expense, Fee, Payment, Revenue, Salary} from "@/types/utils";
import dynamic from "next/dynamic";
import {formatCurrency} from "@/lib/utils";
import {Role} from "@/lib/sidebar-data";

interface FinanceTabProps {
    revenue: Revenue[],
    expenses: Expense[],
    salaries: Salary[],
    payments: Payment[],
    fees: Fee[]
    user_role?: Role
}

const FeesTable = dynamic(() => import("./fees-table"))
const ExpensesTable = dynamic(() => import("./expenses-table"))
const SalariesTable = dynamic(() => import("./salaries-table"))
const PaymentsTable = dynamic(() => import("./payments-table"))

export const FinanceTabs = (props: FinanceTabProps) => {
    const {revenue, expenses, salaries, fees, payments, user_role} = props;

    return (
        <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="overview" className="gap-2 cursor-pointer">
                        <GraduationCap className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    {user_role === "parent" && (
                        <TabsTrigger value="payments" className="gap-2 cursor-pointer">
                            <CircleDollarSign className="h-4 w-4"/>
                            <span className="tabs-text">Payments</span>
                        </TabsTrigger>
                    )}

                    {(user_role === "admin" || user_role === "accountant") && (
                        <>
                            <TabsTrigger value="expenses" className="gap-2 cursor-pointer">
                                <CircleDollarSign className="h-4 w-4"/>
                                <span className="tabs-text">Expenses</span>
                            </TabsTrigger>
                            <TabsTrigger value="salaries" className="gap-2 cursor-pointer">
                                <HandCoins className="h-4 w-4"/>
                                <span className="tabs-text">Salaries</span>
                            </TabsTrigger>
                        </>
                    )}
                </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
                <OverviewTab
                    revenue={revenue}
                    expenses={expenses}
                    salaries={salaries}
                    fees={fees}
                />
            </TabsContent>

            <TabsContent value="payments" className="mt-6">
                <PaymentsTab payments={payments}/>
            </TabsContent>

            <TabsContent value="expenses" className="mt-6">
                <ExpensesTab expenses={expenses}/>
            </TabsContent>

            <TabsContent value="salaries" className="mt-6">
                <SalariesTab salaries={salaries}/>
            </TabsContent>

            {/*<TabsContent value="fees" className="mt-6">*/}
            {/*    <FeesTab fees={fees}/>*/}
            {/*</TabsContent>*/}
        </Tabs>
    )
}

const OverviewTab = ({
                         revenue,
                         expenses,
                         salaries,
                         fees
                     }: {
    revenue: Revenue[],
    expenses: Expense[],
    salaries: Salary[],
    fees: Fee[]
}) => {


    const totalRevenue = formatCurrency(revenue)

    const totalExpenses = formatCurrency(expenses)

    const totalSalaries = formatCurrency(salaries)

    return (
        <div className="space-y-8">
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalRevenue}/=</div>
                        {/*<p className="text-xs text-muted-foreground">*/}
                        {/*    +18% from last month*/}
                        {/*</p>*/}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Expenses
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalExpenses}/=</div>
                        {/*<p className="text-xs text-muted-foreground">*/}
                        {/*    12 pending transactions*/}
                        {/*</p>*/}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Salary amount</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalSalaries}/=</div>
                        {/*<p className="text-xs text-muted-foreground">3 overdue payments</p>*/}
                    </CardContent>
                </Card>
            </div>

            <FeesTable data={fees}/>
        </div>
    )
}

const PaymentsTab = ({payments}: { payments: Payment[] }) => {
    return (
        <PaymentsTable data={payments}/>
    )
}

const ExpensesTab = ({expenses}: { expenses: Expense[] }) => {
    return (
        <ExpensesTable data={expenses}/>
    )
}

const SalariesTab = ({salaries}: { salaries: Salary[] }) => {
    return (
        <SalariesTable data={salaries}/>
    )
}

// const FeesTab = ({fees}: { fees: Fee[] }) => {
//     return (
//         <SalariesTable data={fees}/>
//     )
// }