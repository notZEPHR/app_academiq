"use client";

import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";
import {Button} from "@/components/ui/button";
import {Building2, Edit3, GraduationCap, Layers3, Users2} from "lucide-react";
import {useDepartmentStore} from "@/lib/store/department-store";
import {capitalizeFirstLetter} from "@/lib/utils";
import {Department} from "@/types/utils";
import {useNetwork} from "@/components/providers/network-provider";

export function DepartmentHeader({department}: { department: Department }) {
    const openDialog = useDepartmentStore((state) => state.openDialog)
    const {isOnline} = useNetwork();

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl sm:text-2xl font-semibold leading-tight flex items-center gap-2">
                                <Building2 className="h-6 w-6"/>
                                {capitalizeFirstLetter(department?.name)}
                            </h1>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Head of Department:{" "}
                            <span
                                className="font-medium">{department?.head?.name ? capitalizeFirstLetter(department?.head?.name) : "Not-Assigned"}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            className="gap-2 cursor-pointer"
                            onClick={openDialog}
                            aria-label="Edit department"
                            disabled={!isOnline}
                        >
                            {!isOnline ? (
                                <p className="text-xs text-yellow-600 font-medium">
                                    Network error
                                </p>
                            ) : (
                                <>
                                    <Edit3 className="h-4 w-4"/> Edit Department
                                </>
                            )}
                        </Button>
                    </div>
                </div>
                <Separator/>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <GraduationCap className="h-4 w-4"/>
                            Subjects
                        </div>
                        <div className="font-medium">{department?.subjects.length}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <Layers3 className="h-4 w-4"/>
                            Classes
                        </div>
                        <div className="font-medium">{department?.classes.length}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <Users2 className="h-4 w-4"/>
                            Teachers
                        </div>
                        <div className="font-medium">{department?.teachers.length}</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
