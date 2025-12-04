// app/not-found.tsx

import {Empty, EmptyDescription, EmptyHeader, EmptyTitle} from "@/components/ui/empty";

export default function NotFound() {
    return (
        <main
            className="relative flex min-h-screen w-full items-center justify-center overflow-hidden
                 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.1),transparent_70%)]
                 text-foreground"
        >
            <Empty>
                <EmptyHeader>
                    <EmptyTitle className="font-extrabold text-8xl">404</EmptyTitle>
                    <EmptyDescription className="whitespace-nowrap text-center">
                        The page you&apos;re looking for might have been <br/>
                        moved or doesn&apos;t exist.
                    </EmptyDescription>
                </EmptyHeader>
            </Empty>
        </main>
    );
}
