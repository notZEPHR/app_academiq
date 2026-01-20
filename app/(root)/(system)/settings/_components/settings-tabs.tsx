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
import React, {useEffect, useState} from "react";
import {authClient} from "@/lib/auth/auth-client";
import SetAccountPassword from "./set-account-password";
import SessionsTab from "./sessions-tab";
import PasskeyForm from "@/app/(root)/(system)/settings/_components/passkey-form";
import dynamic from "next/dynamic";
import {Organization} from "better-auth/client";
import {useOrgStore} from "@/lib/store/organization-store";
import {Invitation, User} from "@/types/utils";
import {useQuery} from "@tanstack/react-query";
import {
    getAllUserSessions,
    getUserAccounts,
    getUserFromSession,
    getUserInvitations,
    getUserOrganizations,
    getUserPasskeys
} from "@/lib/server/actions/user-actions";
import {Account, Session} from "better-auth";
import {Passkey} from "@better-auth/passkey";
import {Skeleton} from "@/components/ui/skeleton";

interface SettingsTabsProps {
    activeTab: string;
    user: User;
    currentSessionId: string;
    isTwoFactorEnabled?: boolean | null;
}

const ProfileFormMemo = React.memo(ProfileForm)
const NotificationsFormMemo = React.memo(NotificationsForm)
const SystemPreferencesFormMemo = React.memo(SystemPreferencesForm)
const UsersTable = dynamic(() => import("./users-table"));
const MembersTable = dynamic(() => import("./members-table"));
const OrganizationsTable = dynamic(() => import("./organizations-table"));
const InvitationsTable = dynamic(() => import("./invitations-table"));

const SettingsTabs = ({
                          activeTab,
                          user,
                          currentSessionId,
                          isTwoFactorEnabled,
                      }: SettingsTabsProps) => {
    const [selectedTab, setSelectedTab] = useState(activeTab);
    const {data: activeOrganization, isPending} = authClient.useActiveOrganization()
    const setOrgCount = useOrgStore((state) => state.setOrganizationsCount);

    const {data: activeUser} = useQuery<User>({
        queryKey: ["user"],
        queryFn: getUserFromSession,
        initialData: user,
        staleTime: 60 * 1000,
        refetchOnMount: false
    })
    const {id: selfId, userRole} = activeUser;

    const {data: allUserSessions = [], isLoading: sessionsLoading} = useQuery<Session[]>({
        queryKey: ["sessions"],
        queryFn: getAllUserSessions,
        staleTime: 5 * 60 * 1000
    })

    const {data: accounts = [], isLoading: accountsLoading} = useQuery<Account[]>({
        queryKey: ["accounts"],
        queryFn: getUserAccounts,
        staleTime: 5 * 60 * 1000
    })
    const hasPasswordAccount = accounts.some((a => a.providerId === "credential"))

    const {data: passkeys = [], isLoading: passkeysLoading} = useQuery<Passkey[]>({
        queryKey: ["passkeys"],
        queryFn: getUserPasskeys,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const {data: organizations = [], isLoading: organizationsLoading} = useQuery<Organization[]>({
        queryKey: ["organizations"],
        queryFn: getUserOrganizations,
        staleTime: 5 * 60 * 1000,
        // gcTime: 5 * 60 * 1000
    })
    const totalOrganizations = organizations.length

    const {data: invitations = [], isLoading: invitationsLoading} = useQuery<Invitation[]>({
        queryKey: ["invitations"],
        queryFn: getUserInvitations,
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: userRole === "admin"
    })
    const userInvites = invitations?.filter(
        invitation => invitation.status === "pending"
    )

    useEffect(() => {
        setOrgCount(totalOrganizations ?? 0);
    }, [totalOrganizations, setOrgCount]);

    useEffect(() => {
        setSelectedTab(activeTab);
    }, [activeTab]);


    const handleTabChange = (tab: string) => {
        setSelectedTab(tab);
    }

    const members = activeOrganization?.members
    const total = members?.length ?? 0
    const pendingInvitations = activeOrganization?.invitations?.filter(
        invite => invite.status === "pending"
    )
    const totalInvites = pendingInvitations?.length ?? 0
    const totalUserInvites = userInvites?.length ?? 0

    // if (!data) {
    //     return (
    //         <div className="flex flex-col gap-6">
    //             <Skeleton className="h-10 w-[600px] max-sm:w-[380px] rounded-md bg-muted-foreground/15"/>
    //             <Skeleton className="h-[610px] w-full rounded-md bg-muted-foreground/15"/>
    //         </div>
    //     )
    // }
    // const user = data.user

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
                    <TabsTrigger value="preferences" className="gap-2 cursor-pointer">
                        <Settings className="h-4 w-4"/>
                        <span className="tabs-text">Preferences</span>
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
                            <ProfileFormMemo user={activeUser}/>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="space-y-4">
                    {(passkeysLoading || accountsLoading) ? (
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
                                        <PasswordUpdateForm/>
                                    ) : (
                                        <SetAccountPassword/>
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
                                        <TwoFactorForm isEnabled={isTwoFactorEnabled ?? false}/>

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
                                    <PasskeyForm passkeys={passkeys}/>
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
                            {sessionsLoading ? (
                                <div className="space-y-6">
                                    <Skeleton className="h-37 w-full"/>
                                    <div className="flex flex-col gap-4">
                                        <span className="text-2xl font-medium">Other Active Sessions</span>
                                        <Skeleton className="h-20 w-full"/>
                                    </div>
                                </div>
                            ) : (
                                <SessionsTab
                                    currentSessionId={currentSessionId}
                                    allUserSessions={allUserSessions}
                                />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="organizations" className="space-y-4">
                    {(organizationsLoading || invitationsLoading || isPending) ? (
                        <div className="flex flex-col gap-4">
                            <Skeleton className="h-92 w-full"/>
                            <Skeleton className="h-92 w-full"/>
                            <Skeleton className="h-92 w-full"/>
                        </div>
                    ) : (
                        <>
                            <InvitationsTable
                                data={userRole === "admin" ? pendingInvitations : userInvites}
                                organizations={organizations}
                                total={userRole === "admin" ? totalInvites : totalUserInvites}
                            />
                            <OrganizationsTable
                                data={organizations}
                                total={totalOrganizations}
                            />
                            {userRole === "admin" && (
                                <MembersTable
                                    data={members}
                                    total={total}
                                    selfId={selfId}
                                />
                            )}
                        </>
                    )}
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
