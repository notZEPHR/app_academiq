"use client"

import React, {useState} from 'react'
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

interface TanstakProviderProps {
    children: React.ReactNode
}

const TanstackProvider = ({children}: TanstakProviderProps) => {
    const [queryClient] = useState(() => new QueryClient())

    return (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
}
export default TanstackProvider
