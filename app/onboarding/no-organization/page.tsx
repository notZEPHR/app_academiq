import {Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle} from "@/components/ui/empty";
import {DoorOpen, Phone} from "lucide-react";
import {SignOutForServer} from "@/lib/server/sign-out-for-server";


const NoOrganization = async () => {
    return (
        <main
            className="relative flex min-h-screen w-full items-center justify-center overflow-hidden
                 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.1),transparent_70%)]
                 text-foreground"
        >
            <Empty>
                <EmptyHeader>
                    <EmptyTitle className="font-extrabold text-8xl">307</EmptyTitle>
                    <EmptyDescription className="whitespace-nowrap text-center">
                        It seems you are not a member of any organization, <br/>
                        please contact our support team for assistance
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <div className="flex gap-2">
                        <a
                            href="https://academiq.store/contact-us"
                            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-background px-5 py-2 rounded font-semibold"
                        >
                            <Phone className="h-5 w-5"/>
                            Contact Support
                        </a>
                        <form action={SignOutForServer}>
                            <button
                                type="submit"
                                className="flex items-center gap-2 bg-destructive hover:bg-destructive/70 text-background px-5 py-2 rounded font-semibold cursor-pointer"
                            >
                                <DoorOpen className="h-5 w-5"/>
                                Log out
                            </button>
                        </form>
                    </div>
                </EmptyContent>
            </Empty>
        </main>
    );
}
export default NoOrganization
