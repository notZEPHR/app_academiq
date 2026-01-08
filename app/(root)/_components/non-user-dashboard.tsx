import {AlertTriangle} from "lucide-react"
import InfoCards from "@/app/(root)/_components/info-cards";

const UserDashboard = () => {
    return (
        <>
            {/* Top message */}
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
                <div className="col-span-full rounded-lg border border-destructive/30 bg-destructive/5 p-6">
                    <div className="flex items-start gap-4">
                        <AlertTriangle className="h-6 w-6 text-destructive"/>
                        <div>
                            <h2 className="text-lg font-semibold text-destructive">
                                Failed to load user data
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground dark:text-white">
                                We couldn’t retrieve your dashboard information. This may be due
                                to missing permissions or a temporary system issue. Please try again later.
                                <br/>If the issue persists, please contact support.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Placeholder content */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

                <InfoCards
                    type="activities"
                    heading="Why am I seeing this?"
                    data={[
                        {
                            title: "Limited Access",
                            description:
                                "Your account does not have proper permissions to access dashboards.",
                        },
                        {
                            title: "Temporary Issue",
                            description:
                                "If this is unexpected, the system may still be syncing your account.",
                        },
                    ]}
                />

                <InfoCards
                    type="events"
                    heading="Next Steps"
                    data={[
                        {
                            title: "Wait a moment",
                            description: "Try refreshing after a short delay.",
                        },
                        {
                            title: "Reach out",
                            description: "Contact support if the issue persists.",
                        },
                    ]}
                />
            </div>
        </>
    )
}

export {UserDashboard}
