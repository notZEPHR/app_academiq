import React from 'react'
import {ChevronLeft, ChevronRight, CircleDollarSign, GraduationCap, HandCoins} from "lucide-react";
import {Skeleton} from "@/components/ui/skeleton";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";

const Loading = () => {

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Finance & Fees</h1>
                <p className="text-muted-foreground">
                    Manage all finances
                </p>
            </div>
            <div className="space-y-4">
                <Tabs aria-disabled={true}>
                    <TabsList className="flex-wrap settings tabs">
                        <TabsTrigger disabled value="overview" className="gap-2">
                            <GraduationCap className="h-4 w-4"/>
                            <span className="tabs-text">Overview</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="expenses" className="gap-2">
                            <CircleDollarSign className="h-4 w-4"/>
                            <span className="tabs-text">Expenses</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="salaries" className="gap-2">
                            <HandCoins className="h-4 w-4"/>
                            <span className="tabs-text">Salaries</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="space-y-8">
                    <div className="grid gap-4 md:grid-cols-3">
                        {Array.from({length: 3}).map((_, index) => (
                            <Skeleton key={index} className="h-[150px] w-full"/>
                        ))}
                    </div>

                    <Card>
                        <div className="w-full space-y-4 p-4">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">Show</span>
                                    <Select value="5" disabled>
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
                                    placeholder="Search..."
                                    className="h-8 w-full sm:w-64"
                                />
                            </div>
                            <Skeleton className="h-[500px] w-full"/>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-muted-foreground">
                                    Showing 1 to 1 of 1 entries
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled
                                    >
                                        <ChevronLeft className="h-4 w-4"/>
                                        <span className="sr-only">Previous page</span>
                                    </Button>
                                    <Button
                                        size="icon"
                                        className="h-8 w-8"
                                    >
                                        1
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled
                                    >
                                        <ChevronRight className="h-4 w-4"/>
                                        <span className="sr-only">Next page</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
export default Loading
