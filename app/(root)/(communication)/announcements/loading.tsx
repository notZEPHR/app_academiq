import {Skeleton} from "@/components/ui/skeleton";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Skeleton className="h-9 w-[250px]"/>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}
export default Loading
