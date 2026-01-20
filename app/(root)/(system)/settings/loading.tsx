import React from 'react'
import {Building2, CircleUserRound, Key, Settings, ShieldBan} from "lucide-react";
import {Skeleton} from "@/components/ui/skeleton";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs";

const Loading = () => {

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and system preferences
                </p>
            </div>
            <div className="space-y-4">
                <Tabs aria-disabled={true}>
                    <TabsList className="flex-wrap settings tabs">
                        <TabsTrigger disabled value="profile" className="gap-2">
                            <CircleUserRound className="h-4 w-4"/>
                            <span className="tabs-text">Profile</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="security" className="gap-2">
                            <ShieldBan className="h-4 w-4"/>
                            <span className="tabs-text">Security</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="sessions" className="gap-2">
                            <Key className="h-4 w-4"/>
                            <span className="tabs-text">Sessions</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="organizations" className="gap-2">
                            <Building2 className="h-4 w-4"/>
                            <span className="tabs-text">Organizations</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="preferences" className="gap-2">
                            <Settings className="h-4 w-4"/>
                            <span className="tabs-text">Preferences</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                    <div className="flex flex-col space-y-1.5 p-6">
                        <h1 className="text-2xl font-semibold leading-none tracking-tight">
                            Profile Information
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Update your personal information
                        </p>
                    </div>
                    <div className="p-6 pt-0">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default Loading
