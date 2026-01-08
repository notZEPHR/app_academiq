"use client"

import React, {useEffect, useState} from 'react'
import {Button} from "@/components/ui/button";
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
import {KeySquare} from "lucide-react";
import CustomLoader from "@/components/custom-loader";

const PasskeyButton = () => {
    const router = useRouter()
    const {refetch} = authClient.useSession()
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        authClient.signIn.passkey({
            autoFill: true,
        }, {
            onSuccess: () => {
                refetch()
                router.push("/")
            }
        })
    }, [refetch, router]);

    return (
        <Button
            variant="outline"
            type="button"
            className="cursor-pointer"
            onClick={() => {
                setLoading(true);
                authClient.signIn.passkey(undefined, {
                    onSuccess: () => {
                        toast.success("Welcome back to Academiq!")
                        setLoading(false);
                        refetch()
                        router.push("/")
                    }
                })
            }}
        >
            {loading ? (
                <CustomLoader className="h-4 w-4 border-primary"/>
            ) : (
                <>
                    <KeySquare/> Passkey
                </>
            )}
        </Button>
    )
}
export default PasskeyButton
