"use client"

import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {CircleDollarSign, DollarSign, GraduationCap, HandCoins} from "lucide-react";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Payment} from "@/types/utils";
import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";
import {useQuery} from "@tanstack/react-query";
import {getTotalExpenses, getTotalRevenue} from "@/lib/actions/db-queries";
import {formatAmount} from "@/lib/utils";
import {Skeleton} from "@/components/ui/skeleton";
import {useOrgStore} from "@/lib/store/organization-store";
import {FinanceTabsSkeleton} from "@/components/global-skeletons";
import {useOrganization} from "@/components/providers/organization-provider";

interface FinanceTabProps {
    payments: Payment[],
    user_role?: Role
}

const FeesTable = dynamic(() => import("./fees-table"), {ssr: false})
const ExpensesTable = dynamic(() => import("./expenses-table"), {ssr: false})
const SalariesTable = dynamic(() => import("./salaries-table"), {ssr: false})
const PaymentsTable = dynamic(() => import("./payments-table"), {ssr: false})

export const FinanceTabs = (props: FinanceTabProps) => {
    const {payments, user_role} = props;
    const isAllowed = user_role === "admin" || user_role === "accountant";
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const {activeOrganization} = useOrganization()
    const orgId = activeOrganization?.id

    if (isOrgLoading) {
        return (
            <FinanceTabsSkeleton/>
        )
    }

    return (
        <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="overview" className="gap-2 cursor-pointer">
                        <GraduationCap className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    {user_role === "parent" && (
                        <TabsTrigger value="payments" className="gap-2 cursor-pointer" disabled={true}>
                            <CircleDollarSign className="h-4 w-4"/>
                            <span className="tabs-text">Payments (Coming Soon)</span>
                        </TabsTrigger>
                    )}

                    {isAllowed && (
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
                <OverviewTab isAllowed={isAllowed} orgId={orgId}/>
            </TabsContent>

            <TabsContent value="payments" className="mt-6">
                <PaymentsTab payments={payments} orgId={orgId}/>
            </TabsContent>

            <TabsContent value="expenses" className="mt-6">
                <ExpensesTab orgId={orgId}/>
            </TabsContent>

            <TabsContent value="salaries" className="mt-6">
                <SalariesTab orgId={orgId}/>
            </TabsContent>
        </Tabs>
    )
}

const OverviewTab = ({isAllowed, orgId}: { isAllowed: boolean, orgId?: string }) => {
    const {data: totalRevenue = 0, isLoading: loadingTotalRevenue} = useQuery({
        queryKey: ["total-revenue", orgId],
        queryFn: getTotalRevenue,
        enabled: isAllowed && !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
    })

    const {data: totalExpenses = 0, isLoading: loadingTotalExpenses} = useQuery({
        queryKey: ["total-expenses", orgId],
        queryFn: getTotalExpenses,
        enabled: isAllowed && !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
    })

    const difference = totalRevenue - totalExpenses

    return (
        <div className="space-y-8">
            {isAllowed && (
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue (Tshs)</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground"/>
                        </CardHeader>
                        <CardContent>
                            {loadingTotalRevenue ? (
                                <Skeleton className="h-5 w-[150px]"/>
                            ) : (
                                <div className="text-2xl font-bold">{formatAmount(totalRevenue)}</div>
                            )}
                            {/*<p className="text-xs text-muted-foreground">*/}
                            {/*    +18% from last month*/}
                            {/*</p>*/}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Expenses (Tshs)
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground"/>
                        </CardHeader>
                        <CardContent>
                            {loadingTotalExpenses ? (
                                <Skeleton className="h-5 w-[150px]"/>
                            ) : (
                                <div className="text-2xl font-bold">{formatAmount(totalExpenses)}</div>
                            )}
                            {/*<p className="text-xs text-muted-foreground">*/}
                            {/*    12 pending transactions*/}
                            {/*</p>*/}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {`${difference > 0
                                    ? "Profit"
                                    : difference < 0
                                        ? "Loss"
                                        : "Profit/Loss"
                                } (Tshs)`}
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatAmount(difference)}</div>
                            {/*<p className="text-xs text-muted-foreground">3 overdue payments</p>*/}
                        </CardContent>
                    </Card>
                </div>
            )}

            <FeesTable/>
        </div>
    )
}

const PaymentsTab = ({payments, orgId}: { payments: Payment[], orgId?: string }) => {
    return (
        <PaymentsTable data={payments} orgId={orgId}/>
    )
}

const ExpensesTab = ({orgId}: { orgId?: string }) => {
    return (
        <ExpensesTable orgId={orgId}/>
    )
}

const SalariesTab = ({orgId}: { orgId?: string }) => {
    return (
        <SalariesTable orgId={orgId}/>
    )
}

// const FeesTab = ({fees}: { fees: Fee[] }) => {
//     return (
//         <SalariesTable data={fees}/>
//     )
// }