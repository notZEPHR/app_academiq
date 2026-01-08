import React from "react";
import DashboardComponent from "./_components/dashboard-component";

export default async function DashboardPage() {

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here&apos;s what&apos;s happened so far.
                </p>
            </div>
            <DashboardComponent/>
        </div>
    );
}
