import SettingsTabs from "./_components/settings-tabs";
import {requireAuth} from "@/lib/server/user-authentication";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import {redirect} from "next/navigation";

export default async function SettingsPage() {

    const headersList = await headers();

    const [session, accounts, sessions, passkeys] = await Promise.all([
        requireAuth(),
        auth.api.listUserAccounts({headers: headersList}),
        auth.api.listSessions({headers: headersList}),
        auth.api.listPasskeys({headers: headersList}),
        // auth.api.userHasPermission({
        //     headers: headersList,
        //     body: {permission: {user: ["list"]}}
        // })
    ])

    // let userData;
    // if (hasPermission) {
    //     userData = await auth.api.listUsers({
    //         headers: await headers(),
    //         query: {sortBy: "createdAt", sortDirection: "desc"}
    //     })
    // }

    const organizations = await auth.api.listOrganizations({
        headers: headersList
    })

    const totalOrganizations = organizations.length

    if (session && !organizations.length) {
        if (session.user.userRole === "admin") {
            redirect("/onboarding");
        } else {
            redirect("/onboarding/no-organization");
        }
    }

    // const users = userData?.users
    // const total = userData?.total


    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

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
                currentSessionId={currentSessionId}
                selfId={selfId}
                allUserSessions={sessions}
                hasPasswordAccount={hasPasswordAccount}
                isTwoFactorEnabled={isTwoFactorEnabled}
                passkeys={passkeys}
                organizations={organizations}
                totalOrganizations={totalOrganizations}
                // users={users}
                // total={total}
                // hasPermission={hasPermission}
                // user_role={user_role}
            />
        </div>
    );
}
