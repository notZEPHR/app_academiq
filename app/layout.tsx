import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
// @ts-expect-error - globals.css is not a module
import "./globals.css";
import {ThemeProvider} from "@/components/theme-provider";
import {Toaster} from "sonner";
import TanstackProvider from "@/components/providers/tanstack-provider";
import RealtimeProvider from "@/components/providers/realtime-provider";
import {NetworkProvider} from "@/components/providers/network-provider";
import {OfflineBanner} from "@/components/network/offline-banner";
import {OrganizationProvider} from "@/components/providers/organization-provider";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Academiq - School Management System",
    description:
        "Comprehensive school management system for administrators, teachers, students, and parents",
    icons: {
        icon: "/favicon.png",
    },
};

export default function RootLayout(props: LayoutProps<"/">) {
    return (
        <html lang="en" suppressHydrationWarning>
        <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
        <NetworkProvider>
            <TanstackProvider>
                <RealtimeProvider>
                    <OrganizationProvider>
                        <ThemeProvider
                            attribute="class"
                            defaultTheme="system"
                            enableSystem
                            disableTransitionOnChange
                        >
                            <OfflineBanner/>
                            {props.children}
                            <Toaster position="top-right" duration={1500}/>
                            {/*<ImpersonationIndicator/>*/}
                        </ThemeProvider>
                    </OrganizationProvider>
                </RealtimeProvider>
            </TanstackProvider>
        </NetworkProvider>
        </body>
        </html>
    );
}
