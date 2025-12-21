"use client"

import React, {createContext, useContext} from 'react'
import {Role} from "@/lib/sidebar-data";
import {AdminDashboard} from "./admin-dashboard";
import {TeacherDashboard} from "./teacher-dashboard";
import {ParentDashboard} from "./parent-dashboard";
import {AccountantDashboard} from "./accountant-dashboard";
import {SecretaryDashboard} from "./secretary-dashboard";

const RoleContext = createContext<Role | null>(null);

export const useRole = () => useContext(RoleContext);

const DASHBOARD_BY_ROLE: Record<Role, React.ComponentType> = {
    admin: AdminDashboard,
    teacher: TeacherDashboard,
    parent: ParentDashboard,
    accountant: AccountantDashboard,
    secretary: SecretaryDashboard,
};

const DashboardComponent = () => {
    // Get user role from the database using react query
    const userRole = "admin";

    // if (isLoading) return <div>Loading...</div>;
    // if (isError || !user) return <div>Unable to load user data</div>;

    const DashboardByRole = DASHBOARD_BY_ROLE[userRole]

    return (
        <RoleContext.Provider value={userRole}>
            <DashboardByRole/>
        </RoleContext.Provider>
    )
}
export default DashboardComponent
