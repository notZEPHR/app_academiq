import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import AnalyticsChartWrapper from "@/app/(root)/(system)/analytics/_components/analytics-chart-wrapper";

export default async function AnalyticsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Comprehensive analytics and insights
                </p>
            </div>

            <div>
                <AnalyticsChartWrapper/>
                {/*<AnalyticsCharts*/}
                {/*    type="bar-chart"*/}
                {/*    title="Student & Teacher Growth"*/}
                {/*    description="Monthly enrollment trends"*/}
                {/*    barData={barData}*/}
                {/*/>*/}
                {/*<AnalyticsCharts*/}
                {/*    type="pie-chart"*/}
                {/*    title="Student Status Distribution"*/}
                {/*    description="Active vs Inactive students"*/}
                {/*    pieData={pieData}*/}
                {/*/>*/}
                {/*<AnalyticsCharts*/}
                {/*    type="stacked-bar-chart"*/}
                {/*    title="Student NECTA Performance"*/}
                {/*    description="Yearly comparison"*/}
                {/*    stackedBarData={stackedBarData}*/}
                {/*/>*/}
                {/*<AnalyticsCharts*/}
                {/*    type="line-chart"*/}
                {/*    title="School Yearly Performance"*/}
                {/*    description="As per National Standards"*/}
                {/*    lineData={lineData}*/}
                {/*/>*/}
            </div>
        </div>
    );
}
