"use client"

import React, {useState} from 'react'
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import DashboardHeaderWrapper from "./dashboard-header-wrapper";
import {Progress} from "@/components/ui/progress";
import Image from "next/image";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import {isRole} from "@/lib/utils";
import AcademiqLoader from "@/components/academiq-loader";
import Loader from "@/components/loader";


interface SidebarWrapperProps {
    children: React.ReactNode;
}

type LoaderState = "none" | "register" | "login";

const Loading = () => {
    return (
        <div className="flex justify-center items-center h-screen">
            <AcademiqLoader/>
        </div>
    )
}
const SidebarWrapper = ({children}: SidebarWrapperProps) => {
    const [loader, setLoader] = useState<LoaderState>("none");
    const [value, setValue] = useState(0)
    const {data, isPending} = authClient.useSession()
    const router = useRouter();
    const orgId = data?.session.activeOrganizationId

    const {data: role, isLoading} = useQuery({
        queryKey: ["user_role", orgId, data?.user?.id],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!data && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"


    React.useEffect(() => {
        if (!isPending && !data) {
            router.push("/sign-in")
        }
    }, [isPending, data, router]);

    React.useEffect(() => {
        const signUpFlag = sessionStorage.getItem("just-signed-up")
        const signInFlag = sessionStorage.getItem("just-signed-in")

        if (signUpFlag === "true") {
            setLoader("register")
            sessionStorage.removeItem("just-signed-up")
        } else if (signInFlag === "true") {
            setLoader("login")
            sessionStorage.removeItem("just-signed-in")
        }

    }, []);

    const LOGIN_DURATION = 3000;
    const STEP_TIME = 100;
    const STEP = 100 / (LOGIN_DURATION / STEP_TIME);

    React.useEffect(() => {
        if (loader !== "login") return;
        setValue(0);

        const interval = setInterval(() => {
            setValue((prev) => Math.min(prev + STEP, 100))
        }, STEP_TIME);
        return () => clearInterval(interval);
    }, [loader, STEP]);

    React.useEffect(() => {
        if (loader === "register") {
            const timer = setTimeout(() => {
                setLoader("none")
            }, 4000)

            return () => clearTimeout(timer)
        }

        if (loader === "login") {
            const timer = setTimeout(() => {
                setLoader("none")
            }, LOGIN_DURATION)

            return () => clearTimeout(timer)
        }
    }, [loader])

    if (loader === "register") {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader/>
            </div>
        )
    }

    if (loader === "login") {
        return (
            // <DotLottieReact
            //     src="https://pub-08580d74d2cd4fd19852c2b133b3664c.r2.dev/loaders/custom-preloader.lottie"
            //     autoplay
            //     loop
            //     speed={1.5}
            // />
            <div className="flex flex-col justify-center items-center gap-3 h-screen">
                <Image
                    src="/logo-light.svg"
                    width={50}
                    height={30}
                    alt="logo-light"
                />
                <Progress className="max-w-[500px]" value={value}/>
            </div>
        )
    }

    if (isPending) {
        return <Loading/>
    }

    return (
        <>
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                    <AcademiqLoader/>
                </div>
            )}
            <SidebarProvider>
                <AppSidebar user_role={user_role}/>
                <SidebarInset>
                    <DashboardHeaderWrapper/>
                    <div className="flex-1 p-6">
                        {children}
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </>
    )
}
export default SidebarWrapper
