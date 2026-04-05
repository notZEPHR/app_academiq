import {Skeleton} from "@/components/ui/skeleton";
import {Search, Send} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Button} from "@/components/ui/button";

const Loading = () => {
    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Messages
                    </h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Send className="h-4 w-4"/>
                    <span className="action-btn">New Message</span>
                </Button>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-1 order-2 lg:order-1">
                    <CardHeader className="pb-3">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                            <Input
                                placeholder="Search messages..."
                                className="pl-8"
                            />
                        </div>
                    </CardHeader>
                    <div className="p-3 sm:p-6">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </Card>

                <Card className="lg:col-span-2 order-1 lg:order-2">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg sm:text-xl">
                            Conversation
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm">
                            Select a conversation to view messages
                        </CardDescription>
                    </CardHeader>
                    <div className="p-3 sm:p-6">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </Card>
            </div>
        </div>
    )
}
export default Loading
