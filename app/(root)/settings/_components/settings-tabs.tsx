"use client";

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Bell, CircleUserRound, Settings, ShieldBan} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import ProfileForm from "./profile-form";
import NotificationsForm from "./notifications-form";
import SystemPreferencesForm from "./system-preferences-form";
import PasswordUpdateForm from "./password-update-form";
import TwoFactorForm from "./two-factor-form";
import {useState} from "react";

const SettingsTabs = () => {
    const [isEnabled, setIsEnabled] = useState(false)

    return (
        <div>
            <Tabs defaultValue="profile" className="space-y-4">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="profile" className="gap-2 cursor-pointer">
                        <CircleUserRound className="h-4 w-4"/>
                        <span className="tabs-text">Profile</span>
                    </TabsTrigger>
                    <TabsTrigger value="security" className="gap-2 cursor-pointer">
                        <ShieldBan className="h-4 w-4"/>
                        <span className="tabs-text">Security</span>
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2 cursor-pointer">
                        <Bell className="h-4 w-4"/>
                        <span className="tabs-text">Notifications</span>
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
                            <ProfileForm/>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security Settings</CardTitle>
                            <CardDescription>
                                Manage your passwords
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <PasswordUpdateForm/>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Two Factor Authentication</CardTitle>
                                <Badge
                                    className={isEnabled
                                        ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                                        : "border border-gray-300 text-gray-700 dark:border-[#3a3533] dark:text-white bg-transparent"
                                    }
                                >
                                    {isEnabled ? "Enabled" : "Disabled"}
                                </Badge>
                            </div>
                            <CardDescription>
                                Improve account protection with an extra layer of security
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <TwoFactorForm isEnabled={isEnabled} onToggle={setIsEnabled}/>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Notification Preferences</CardTitle>
                            <CardDescription>
                                Configure how you receive notifications
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <NotificationsForm/>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="preferences" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>System Preferences</CardTitle>
                            <CardDescription>
                                Customize your system preferences
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <SystemPreferencesForm/>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
export default SettingsTabs
