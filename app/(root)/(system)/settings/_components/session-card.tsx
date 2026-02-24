"use client"

import React, {useState} from 'react'
import {UAParser} from "ua-parser-js";
import {formatDate, getBrowserInformation} from "@/lib/utils";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Session} from "better-auth";
import {Monitor, Smartphone} from "lucide-react";
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {toast} from "sonner";

const SessionCard = ({
                         session,
                         isCurrentSession = false
                     }: {
    session: Session,
    isCurrentSession: boolean
}) => {
    const userAgentInfo = session.userAgent ? UAParser(session.userAgent) : null;
    const sessionInfo = getBrowserInformation(userAgentInfo);
    const [loading, setLoading] = useState(false);

    const router = useRouter();

    const revokeSession = () => {
        return (
            setLoading(true),
                authClient.revokeSession({
                    token: session.token,
                }, {
                    onSuccess: () => {
                        router.refresh()
                        toast.success("Session revoked successfully")
                        setLoading(false)
                    },
                    onError: (error) => {
                        toast.error(error.error.message || "Failed to delete this session")
                    }
                })
        )
    }

    return (
        <Card>
            <CardHeader className="flex flex-row justify-between">
                <CardTitle className="text-xl">{sessionInfo}</CardTitle>
                {isCurrentSession && (
                    <Badge
                        variant="outline"
                        className="truncate max-sm:w-[150px] max-sm:h-10"
                    >
                        Current Session
                    </Badge>
                )}
            </CardHeader>
            <CardContent className="flex justify-between">
                <div className="flex items-center justify-start gap-5">
                    <div className="flex items-center gap-3">
                        {userAgentInfo?.device.type === "mobile" ? (
                            <Smartphone/>
                        ) : (
                            <Monitor/>
                        )}
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Created: {formatDate(session.createdAt, {timeStyle: "short"})}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Expires: {formatDate(session.expiresAt, {timeStyle: "short"})}
                        </p>
                    </div>
                </div>
                {/*{!isCurrentSession && (*/}
                {/*    <Button*/}
                {/*        variant="destructive"*/}
                {/*        size="sm"*/}
                {/*        onClick={() => revokeSession()}*/}
                {/*        disabled={loading}*/}
                {/*        className="cursor-pointer"*/}
                {/*    >*/}
                {/*        {loading ? (*/}
                {/*            <CustomLoader/>*/}
                {/*        ) : (*/}
                {/*            <Trash2/>*/}
                {/*        )}*/}
                {/*    </Button>*/}
                {/*)}*/}
            </CardContent>
        </Card>
    )
}
export default SessionCard
