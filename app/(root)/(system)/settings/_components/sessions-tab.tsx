"use client"

import React, {useState} from 'react'
import {Session} from "better-auth";
import SessionCard from "./session-card";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";


interface SessionsTabProps {
    currentSessionId: string;
    allUserSessions: Session[];
}

const SessionsTab = ({currentSessionId, allUserSessions}: SessionsTabProps) => {
    // const {data: allUserSessions} = useQuery({
    //     queryKey: ["allUserSessions"],
    //     queryFn: async () => await getAllUserSessions(),
    //     staleTime: 300000
    // })

    const otherSessions = allUserSessions?.filter((s: Session) => s.id !== currentSessionId);
    const currentSession = allUserSessions?.find((s: Session) => s.id === currentSessionId);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const revokeOtherSessions = () => {
        return (
            setLoading(true),
                authClient.revokeOtherSessions(
                    undefined,
                    {
                        onSuccess: () => {
                            router.refresh()
                            toast.success("All sessions revoked successfully")
                            setLoading(false);
                        },
                    }
                )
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
                            onClick={() => revokeOtherSessions()}
                            disabled={loading}
                            className="cursor-pointer"
                        >
                            {loading ? (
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
