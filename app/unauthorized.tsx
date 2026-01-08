"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {useRouter} from "next/navigation";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import CustomLoader from "@/components/custom-loader";

const Unauthorized = () => {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const handleSignOut = async () => {
        setLoading(true)
        try {
            await authClient.signOut()
            toast.success("Logout successful.");
            router.replace("/sign-in")
        } catch (error) {
            toast.error("Failed to log out. Try again.");
            console.error(error);
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="flex items-center justify-center px-4 text-center h-screen">
            <div className="space-y-6">
                <div className="space-y-4">
                    <h1 className="text-4xl font-bold text-gray-900">401 - Unauthorized</h1>
                    <p className="text-muted-foreground">
                        Please log out and sign in again. If the issue persist <br/> please contact support
                    </p>
                </div>
                <div>
                    <Button
                        className="cursor-pointer"
                        onClick={handleSignOut}
                        disabled={loading}
                    >
                        {loading ? (
                            <CustomLoader className="h-4 w-4"/>
                        ) : (
                            "Sign Out"
                        )}
                    </Button>
                </div>
            </div>
        </main>
    )
}
export default Unauthorized
