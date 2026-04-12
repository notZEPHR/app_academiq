import SettingsTabs from "./_components/settings-tabs";
import {requireAuth} from "@/lib/server/user-authentication";
import unauthorized from "@/app/unauthorized";
import {UserIdentity} from "@/types/utils";
import {Role} from "@/lib/sidebar-data";

export default async function SettingsPage(props: PageProps<"/settings">) {

    const url = await props.searchParams;
    const tabParam = url.tab
    const tab = Array.isArray(tabParam) ? tabParam[0] : (tabParam ?? "profile")
    const query = new URLSearchParams(url as Record<string, string>).toString()

    const {session, role} = await requireAuth(`/settings?${query}`)

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    const user = session.user

    const currentSessionId = session.session.id
    const isTwoFactorEnabled = user.twoFactorEnabled;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and system preferences
                </p>
            </div>
            <SettingsTabs
                activeTab={tab}
                user={user as UserIdentity}
                currentSessionId={currentSessionId}
                isTwoFactorEnabled={isTwoFactorEnabled}
            />
        </div>
    );
}
