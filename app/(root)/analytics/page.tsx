import React from "react";
import AnalyticsChartWrapper from "./_components/analytics-chart-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

export default async function AnalyticsPage() {
    const session = await getCurrentUser()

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
