'use client'

import React, {useEffect} from 'react'
import {useQueryClient} from "@tanstack/react-query";
import {useAuthStore} from "@/lib/store/auth-store";
import {supabaseClient} from "@/lib/supabase/client";

const RealtimeProvider = ({children}: { children: React.ReactNode }) => {
    const queryClient = useQueryClient()
    const userId = useAuthStore((state) => state.user?.id)

    useEffect(() => {
        if (!userId) return

        const messageChannel = supabaseClient
            .channel("user_message-realtime")
            .on("postgres_changes", {
                    event: "INSERT",
                    schema: "public",
                    table: "user_message",
                },
                (payload) => {
                    console.log("The payload is:", payload)
                    queryClient.invalidateQueries({queryKey: ["received-messages"]});
                    queryClient.invalidateQueries({queryKey: ["unread-counts"]});
                }
            )
            .subscribe()

        const announcementChannel = supabaseClient
            .channel("user_announcement-realtime")
            .on("postgres_changes", {
                    event: "INSERT",
                    schema: "public",
                    table: "user_announcement",
                },
                (payload) => {
                    console.log("The payload is:", payload)
                    queryClient.invalidateQueries({queryKey: ["all-announcements"]});
                    queryClient.invalidateQueries({queryKey: ["unread-counts"]});
                }
            )
            .subscribe()

        const notificationChannel = supabaseClient
            .channel("user_notification-realtime")
            .on("postgres_changes", {
                    event: "INSERT",
                    schema: "public",
                    table: "user_notification",
                },
                (payload) => {
                    console.log("The payload is:", payload)
                    queryClient.invalidateQueries({queryKey: ["notifications"]});
                }
            )
            .subscribe()
        return () => {
            supabaseClient.removeChannel(messageChannel)
            supabaseClient.removeChannel(announcementChannel)
            supabaseClient.removeChannel(notificationChannel)
        };
    }, [userId, queryClient])
    return (
        <>{children}</>
    )
}
export default RealtimeProvider
