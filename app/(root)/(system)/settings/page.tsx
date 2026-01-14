import SettingsTabs from "./_components/settings-tabs";
import {requireAuth} from "@/lib/server/user-authentication";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function SettingsPage(props: PageProps<"/settings">) {

    const url = await props.searchParams;
    const tab = url.tab as string ?? "profile"
    const query = new URLSearchParams(url as Record<string, string>).toString()


    const headersList = await headers();

    const [session, accounts, sessions, passkeys] = await Promise.all([
        requireAuth(`/settings?${query}`),
        auth.api.listUserAccounts({headers: headersList}),
        auth.api.listSessions({headers: headersList}),
        auth.api.listPasskeys({headers: headersList}),
    ])

    const userEmail = session.user.email;

    const organizations = await auth.api.listOrganizations({
        headers: headersList
    })

    const totalOrganizations = organizations.length

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    let invites;
    if (user_role !== "admin") {
        invites = await auth.api.listUserInvitations({
            headers: headersList,
            query: {email: userEmail}
        })
    }

    const userInvites = invites?.filter(
        invite => invite.status === "pending"
    )

    const selfId = session.user.id
    const currentSessionId = session.session.id
    const hasPasswordAccount = accounts.some((a) => a.providerId === "credential")
    const isTwoFactorEnabled = session.user.twoFactorEnabled;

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
                currentSessionId={currentSessionId}
                selfId={selfId}
                allUserSessions={sessions}
                hasPasswordAccount={hasPasswordAccount}
                isTwoFactorEnabled={isTwoFactorEnabled}
                passkeys={passkeys}
                organizations={organizations}
                totalOrganizations={totalOrganizations}
                userInvites={userInvites}
            />
        </div>
    );
}
