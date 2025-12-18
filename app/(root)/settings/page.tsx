import SettingsTabs from "@/app/(root)/settings/_components/settings-tabs";

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and system preferences
                </p>
            </div>
            <SettingsTabs/>
        </div>
    );
}
