"use client"

import React, {useState} from 'react'
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import Loader from "@/components/loader";
import {Progress} from "@/components/ui/progress";
import Image from "next/image";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import DashboardHeaderWrapper from "./dashboard-header-wrapper";


interface SidebarWrapperProps {
    children: React.ReactNode;
}

type LoaderState = "none" | "register" | "login";


const SidebarWrapper = ({children}: SidebarWrapperProps) => {
    // const [showPostRegisterLoader, setShowPostRegisterLoader] = useState(false);
    // const [showPostLoginLoader, setShowPostLoginLoader] = useState(false);
    const [loader, setLoader] = useState<LoaderState>("none");
    const [value, setValue] = useState(0)
    const {data, isPending} = authClient.useSession()

    const router = useRouter();

    React.useEffect(() => {
        if (!isPending && !data) {
            router.push("/sign-in")
        }
    }, [isPending, data, router]);

    React.useEffect(() => {
        const signUpFlag = sessionStorage.getItem("just-signed-up")

        if (signUpFlag === "true") {
            setLoader("register")
            sessionStorage.removeItem("just-signed-up")
        }

    }, []);

    React.useEffect(() => {
        const signInFlag = sessionStorage.getItem("just-signed-in")

        if (signInFlag === "true") {
            setLoader("login")
            sessionStorage.removeItem("just-signed-in")
        }

    }, []);

    React.useEffect(() => {
        if (loader === "login") return;
        setValue(0);

        const interval = setInterval(() => {
            setValue((prev) => Math.min(prev + 10, 100))
        }, 100);
        return () => clearInterval(interval);
    }, [loader]);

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
            }, 3000)

            return () => clearTimeout(timer)
        }
    }, [loader])

    // if (isPending) return (
    //     <div>Loading...</div>
    // )

    if (loader === "register") {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader/>
            </div>
        )
    }

    if (loader === "login") {
        return (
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

    return (
        <SidebarProvider>
            <AppSidebar/>
            <SidebarInset>
                <DashboardHeaderWrapper/>
                <div className="flex-1 p-6">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
export default SidebarWrapper
