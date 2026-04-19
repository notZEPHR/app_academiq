import SidebarWrapper from "@/app/(root)/_components/sidebar-wrapper";
import {dehydrate, HydrationBoundary, QueryClient} from "@tanstack/react-query";
import {getAllNotifications} from "@/lib/actions/db-queries";

export const dynamic = "force-dynamic";

export default async function DashboardLayout(props: LayoutProps<"/">) {

    const queryClient = new QueryClient()
    await queryClient.prefetchQuery({
        queryKey: ["notifications"],
        queryFn: getAllNotifications,
    })
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <SidebarWrapper>
                {props.children}
            </SidebarWrapper>
            {/*<SidebarProvider>*/}
            {/*    <AppSidebar/>*/}
            {/*    <SidebarInset>*/}
            {/*        <DashboardHeaderWrapper/>*/}
            {/*        <div className="flex-1 p-6">*/}
            {/*            {props.children}*/}
            {/*        </div>*/}
            {/*    </SidebarInset>*/}
            {/*</SidebarProvider>*/}
        </HydrationBoundary>
    );
}
