"use client"

import {Session} from "better-auth";
import SessionCard from "./session-card";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {revokeOtherSessions} from "@/lib/actions/user-actions";
import {getAllUserSessions,} from "@/lib/actions/db-queries";
import {Skeleton} from "@/components/ui/skeleton";
import {useOrgStore} from "@/lib/store/organization-store";


interface SessionsTabProps {
    currentSessionId: string;
    orgId?: string;
}

const SessionsTab = ({currentSessionId, orgId}: SessionsTabProps) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    const {data: allUserSessions = [], isLoading: sessionsLoading} = useQuery<Session[]>({
        queryKey: ["sessions", orgId],
        queryFn: getAllUserSessions,
        staleTime: 5 * 60 * 1000,
        enabled: !!orgId,
    })

    const otherSessions = allUserSessions?.filter((s: Session) => s.id !== currentSessionId);
    const currentSession = allUserSessions?.find((s: Session) => s.id === currentSessionId);

    const queryClient = useQueryClient();
    const {mutate, isPending: revokingSessions} = useMutation({
        mutationFn: revokeOtherSessions,
        mutationKey: ["revokeOtherSessions", orgId],
        onSuccess: () => {
            toast.success("All sessions revoked successfully.");
            queryClient.invalidateQueries({queryKey: ["sessions", orgId]});
        },
        onError: error => {
            toast.error(error.message || "Failed to revoke sessions")
        }
    })

    const handleRevokeOtherSessions = () => {
        mutate()
    }

    if (sessionsLoading || isOrgLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-37 w-full"/>
                <div className="flex flex-col gap-4">
                    <span className="text-2xl font-medium">Other Active Sessions</span>
                    <Skeleton className="h-20 w-full"/>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {currentSession && (
                <SessionCard session={currentSession} isCurrentSession/>
            )}

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-medium">Other Active Sessions</h3>
                    {otherSessions.length > 0 && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRevokeOtherSessions()}
                            disabled={revokingSessions}
                            className="cursor-pointer"
                        >
                            {revokingSessions ? (
                                <>
                                    <CustomLoader/>
                                    <span>Revoking...</span>
                                </>
                            ) : (
                                "Revoke Other Sessions"
                            )}
                        </Button>
                    )}
                </div>

                {otherSessions.length === 0 ? (
                    <Card>
                        <CardContent className="py-8 text-center text-muted-foreground">
                            No other active sessions
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {otherSessions.map((session: Session) => (
                            <SessionCard
                                key={session.id}
                                session={session}
                                isCurrentSession={false}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>

    )
}
export default SessionsTab
