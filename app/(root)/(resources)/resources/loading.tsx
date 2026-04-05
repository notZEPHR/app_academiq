import {Skeleton} from "@/components/ui/skeleton";
import {Input} from "@/components/ui/input";
import {Card} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Upload} from "lucide-react";
import {Button} from "@/components/ui/button";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <Skeleton className="h-5 w-full"/>
                </div>
                <Button disabled>
                    <Upload className="h-4 w-4"/>
                    <span className="action-btn">Upload Resource</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search Resources..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                </div>
                <div className="p-3 sm:p-3">
                    <Skeleton className="h-[500px] w-full"/>
                </div>
            </Card>
        </div>
    )
}
export default Loading
