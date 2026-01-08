"use client"

import React, {useState} from 'react'
import {Ban} from "lucide-react";
import {Button} from "@/components/ui/button";
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {cn} from "@/lib/utils";

const ImpersonationIndicator = () => {
    const [loading, setLoading] = useState(false)
    const router = useRouter();
    const {data: session, refetch} = authClient.useSession();

    if (session?.session.impersonatedBy === null) return null

    const endImpersonation = () => {
        setLoading(true)
        authClient.admin.stopImpersonating(undefined, {
            onSuccess: () => {
                setLoading(false)
                router.push("/settings");
                router.refresh()
                // refetch()
            }
        })
    }

    return (
        <div className="fixed bottom-4 left-4 z-50">
            <Button
                variant="destructive"
                className="cursor-pointer"
                size="sm"
                onClick={endImpersonation}
                disabled={loading}
            >
                <Ban size={4} className={cn(loading && ("animate-spin"))}/>
            </Button>
        </div>
    )
}
export default ImpersonationIndicator
