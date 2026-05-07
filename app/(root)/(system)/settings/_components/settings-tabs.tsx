"use client";

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {AlertTriangle, Building2, CircleUserRound, Key, Settings, ShieldBan} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import ProfileForm from "./profile-form";
import NotificationsForm from "./notifications-form";
import SystemPreferencesForm from "./system-preferences-form";
import PasswordUpdateForm from "./password-update-form";
import TwoFactorForm from "./two-factor-form";
import React, {useEffect, useMemo, useState} from "react";
import SetAccountPassword from "./set-account-password";
import SessionsTab from "./sessions-tab";
import PasskeyForm from "@/app/(root)/(system)/settings/_components/passkey-form";
import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {UserIdentity} from "@/types/utils";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole, getUserAccounts, getUserFromSession, getUserOrganizations} from "@/lib/actions/db-queries";
import {Skeleton} from "@/components/ui/skeleton";
import {useAuthStore} from "@/lib/store/auth-store";
import {Role} from "@/lib/sidebar-data";
import {isRole} from "@/lib/utils";
import {useOrganization} from "@/components/providers/organization-provider";

interface SettingsTabsProps {
    activeTab?: string;
    user: UserIdentity;
    currentSessionId: string;
    isTwoFactorEnabled?: boolean | null;
}

const ProfileFormMemo = React.memo(ProfileForm)
const NotificationsFormMemo = React.memo(NotificationsForm)
const SystemPreferencesFormMemo = React.memo(SystemPreferencesForm)
// const UsersTable = dynamic(() => import("./users-table"));
const MembersTable = dynamic(() => import("./members-table"));
const OrganizationsTable = dynamic(() => import("./organizations-table"));
const InvitationsTable = dynamic(() => import("./invitations-table"));

const SettingsTabs = ({
                          activeTab,
                          user,
                          currentSessionId,
                          isTwoFactorEnabled,
                      }: SettingsTabsProps) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const [selectedTab, setSelectedTab] = useState(activeTab);
    const {activeOrganization, isPending} = useOrganization()
    const userId = useAuthStore((state) => state.user?.id)
    const setOrgCount = useOrgStore((state) => state.setOrganizationsCount);

    const orgId = activeOrganization?.id;

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const {data: activeUser} = useQuery({
        queryKey: ["user", orgId],
        queryFn: getUserFromSession,
        initialData: user,
        staleTime: 60 * 60 * 1000,
        enabled: !!orgId,
    })
    const selfId = activeUser?.id;
    const email = activeUser?.email;

    const {data: accounts = [], isLoading: accountsLoading} = useQuery({
        queryKey: ["accounts", orgId],
        queryFn: getUserAccounts,
        staleTime: 5 * 60 * 1000,
        enabled: !!orgId
    })
    const hasPasswordAccount = accounts.some((a => a.providerId === "credential"))

    const {data: organizations = [], isLoading: organizationsLoading} = useQuery({
        queryKey: ["organizations", orgId],
        queryFn: getUserOrganizations,
        staleTime: 5 * 60 * 1000,
        enabled: !!orgId,
    })
    const totalOrganizations = organizations.length

    useEffect(() => {
        setOrgCount(totalOrganizations ?? 0);
    }, [totalOrganizations, setOrgCount]);

    useEffect(() => {
        setSelectedTab(activeTab);
    }, [activeTab]);


    const handleTabChange = (tab: string) => {
        setSelectedTab(tab);
    }

    const members = useMemo(() => activeOrganization?.members ?? [], [activeOrganization])
    const total = members.length;

    // if (!data) {
    //     return (
    //         <div className="flex flex-col gap-6">
    //             <Skeleton className="h-10 w-[600px] max-sm:w-[380px] rounded-md bg-muted-foreground/15"/>
    //             <Skeleton className="h-[610px] w-full rounded-md bg-muted-foreground/15"/>
    //         </div>
    //     )
    // }
    // const user = data.user

    const organizationTabContent = useMemo(() => {
        if (organizationsLoading || isPending) {
            return (
                <div className="flex flex-col gap-4">
                    <Skeleton className="h-92 w-full"/>
                    <Skeleton className="h-92 w-full"/>
                </div>
            )
        }
        return (
            <>
                {user_role === "admin" && (
                    <InvitationsTable orgId={orgId}/>
                )}
                <OrganizationsTable orgId={orgId}/>
                {user_role === "admin" && (
                    <MembersTable data={members} total={total} selfId={selfId}/>
                )}
            </>
        )
    }, [organizationsLoading, isPending, members, total, user_role, selfId, orgId])

    return (
        <div>
            <Tabs
                value={selectedTab}
                onValueChange={handleTabChange}
                className="space-y-4"
            >
                <TabsList className="flex-wrap settings tabs">
                    <TabsTrigger value="profile" className="gap-2 cursor-pointer">
                        <CircleUserRound className="h-4 w-4"/>
                        <span className="tabs-text">Profile</span>
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2 cursor-pointer">
                        <ShieldBan className="h-4 w-4"/>
                        <span className="tabs-text">Security</span>
                    </TabsTrigger>
                    <TabsTrigger value="sessions" className="gap-2 cursor-pointer">
                        <Key className="h-4 w-4"/>
                        <span className="tabs-text">Sessions</span>
                    </TabsTrigger>
                    <TabsTrigger value="organizations" className="gap-2 cursor-pointer">
                        <Building2 className="h-4 w-4"/>
                        <span className="tabs-text">Organizations</span>
                    </TabsTrigger>
                    <TabsTrigger value="preferences" className="gap-2 cursor-pointer" disabled={true}>
                        <Settings className="h-4 w-4"/>
                        <span className="tabs-text">Preferences (Coming Soon)</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <CardDescription>
                                Update your personal information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <ProfileFormMemo
                                user={activeUser}
                                orgId={orgId}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="space-y-4">
                    {(accountsLoading || isOrgLoading) ? (
                        <div className="space-y-4">
                            <Skeleton className="h-40 w-full"/>
                            <Skeleton className="h-49 w-full"/>
                            <Skeleton className="h-74 w-full"/>
                        </div>
                    ) : (
                        <>
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        {hasPasswordAccount ? (
                                            "Change Account Password"
                                        ) : (
                                            "Set Account Password"
                                        )}
                                    </CardTitle>
                                    <CardDescription>
                                        {hasPasswordAccount ? (
                                            "Manage your passwords"
                                        ) : (
                                            "We will send you a password reset email to set up a password"
                                        )}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {hasPasswordAccount ? (
                                        <PasswordUpdateForm orgId={orgId}/>
                                    ) : (
                                        <SetAccountPassword email={email}/>
                                    )}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>Two Factor Authentication</CardTitle>
                                        <Badge
                                            className={isTwoFactorEnabled
                                                ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                                : "border border-gray-300 text-gray-700 dark:border-[#3a3533] dark:text-white bg-transparent"
                                            }
                                        >
                                            {isTwoFactorEnabled ? "Enabled" : "Disabled"}
                                        </Badge>
                                    </div>
                                    <CardDescription>
                                        Improve account protection with an extra layer of security
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 my-2">
                                    {hasPasswordAccount ? (
                                        <TwoFactorForm isEnabled={isTwoFactorEnabled ?? false} orgId={orgId}/>

                                    ) : (
                                        <div className="flex items-start gap-4">
                                            <AlertTriangle className="h-6 w-6 mt-1 text-destructive"/>
                                            <div>
                                                <h2 className="text-lg font-semibold text-destructive">
                                                    Password not set
                                                </h2>
                                                <p className="mt-1 text-sm text-muted-foreground dark:text-white">
                                                    Please set account password to setup Two Factor Authentication.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Passkeys</CardTitle>
                                    <CardDescription>
                                        Create passkeys to add ease of access to your account
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 my-2">
                                    <PasskeyForm orgId={orgId}/>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </TabsContent>

                <TabsContent value="sessions" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle></CardTitle>
                            <CardDescription></CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <SessionsTab currentSessionId={currentSessionId} orgId={orgId}/>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="organizations" className="space-y-4">
                    {organizationTabContent}
                </TabsContent>
                {/*{(hasPermission && user.userRole === "admin") && (*/}
                {/*    <TabsContent value="users" className="space-y-4">*/}
                {/*        <UsersTable*/}
                {/*            data={users}*/}
                {/*            total={total}*/}
                {/*            selfId={selfId}*/}
                {/*        />*/}
                {/*    </TabsContent>*/}
                {/*)}*/}
                <TabsContent value="preferences" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Preferences</CardTitle>
                            <CardDescription>
                                Configure how you receive notifications
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <NotificationsFormMemo/>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>System Preferences</CardTitle>
                            <CardDescription>
                                Customize your system preferences
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <SystemPreferencesFormMemo/>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
export default SettingsTabs
