"use client";

import {AlertCircle, Database, Loader2, WifiOff} from "lucide-react";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";

interface QueryStateProps {
    className?: string;
    message?: string;
    onRetry?: () => void;
}

/**
 * Loading state with a spinner
 */
export function QueryLoader({className, message = "Loading data..."}: QueryStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 min-h-[200px] space-y-4", className)}>
            <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            <p className="text-sm text-muted-foreground animate-pulse">{message}</p>
        </div>
    );
}

/**
 * Error state with a retry button
 */
export function QueryError({className, message = "Something went wrong. Please try again.", onRetry}: QueryStateProps) {
    return (
        <div
            className={cn("flex flex-col items-center justify-center p-8 min-h-[200px] space-y-4 text-center", className)}>
            <div className="bg-destructive/10 p-3 rounded-full">
                <AlertCircle className="h-8 w-8 text-destructive"/>
            </div>
            <div className="space-y-2">
                <h3 className="font-semibold text-lg">Error Occurred</h3>
                <p className="text-sm text-muted-foreground max-w-[300px]">{message}</p>
            </div>
            {onRetry && (
                <Button onClick={onRetry} variant="outline" size="sm">
                    Try Again
                </Button>
            )}
        </div>
    );
}

/**
 * Empty state for when no results are found
 */
export function QueryEmpty({className, message = "No data found."}: QueryStateProps) {
    return (
        <div
            className={cn("flex flex-col items-center justify-center p-8 min-h-[200px] space-y-4 text-center", className)}>
            <div className="bg-muted p-3 rounded-full">
                <Database className="h-8 w-8 text-muted-foreground"/>
            </div>
            <div className="space-y-1">
                <h3 className="font-medium text-lg">No Results</h3>
                <p className="text-sm text-muted-foreground">{message}</p>
            </div>
        </div>
    );
}

/**
 * Offline state when user has no connection
 */
export function QueryOffline({
                                 className,
                                 message = "You are currently offline. Please check your connection."
                             }: QueryStateProps) {
    return (
        <div
            className={cn("flex flex-col items-center justify-center p-8 min-h-[200px] space-y-4 text-center", className)}>
            <div className="bg-yellow-500/10 p-3 rounded-full">
                <WifiOff className="h-8 w-8 text-yellow-500"/>
            </div>
            <div className="space-y-2">
                <h3 className="font-semibold text-lg">Connection Lost</h3>
                <p className="text-sm text-muted-foreground max-w-[300px]">{message}</p>
            </div>
        </div>
    );
}
