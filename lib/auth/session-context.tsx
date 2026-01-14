"use client"

import {createContext, useContext} from "react";
import {Session} from "better-auth";

export const SessionContext = createContext<Session | null>(null);

export const useSessionContext = () => {
    const context = useContext(SessionContext);
    if (context === undefined) {
        throw new Error("useSessionContext must be used within a SessionProvider");
    }
    return context;
}