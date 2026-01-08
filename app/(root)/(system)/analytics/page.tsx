import React from "react";
import AnalyticsChartWrapper from "./_components/analytics-chart-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function AnalyticsPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Comprehensive analytics and insights
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <AnalyticsChartWrapper
                    className="contents"
                />
            </div>
        </div>
    );
}
