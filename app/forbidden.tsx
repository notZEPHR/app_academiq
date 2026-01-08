import React from 'react'
import {Button} from "@/components/ui/button";
import Link from "next/link";

const Forbidden = () => {
    return (
        <main className="flex items-center justify-center px-4 text-center h-screen overflow-y-hidden">
            <div className="space-y-8">
                <div className="space-y-2">
                    <h1 className="text-4xl font-bold text-gray-900">403 - Forbidden</h1>
                    <p className="text-muted-foreground">
                        You don&apos;t have access to access this page.
                    </p>
                </div>
                <div>
                    <Button asChild>
                        <Link href="/">Go to Dashboard</Link>
                    </Button>
                </div>
            </div>
        </main>
    )
}
export default Forbidden
