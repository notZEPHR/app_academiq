"use client";

import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {Cake, Edit3, IdCard, Mail, MapPin, Mars, Phone, Send, Venus} from "lucide-react";
import {calculateAge, capitalizeFirstLetter, cn, formatUserNida, revertPhoneNumber} from "@/lib/utils";
import {statusConfig} from "@/constants/utils";
import Link from "next/link";
import {useTeacherStore} from "@/lib/store/teacher-store";
import {useNetwork} from "@/components/providers/network-provider";

function initials(name: string) {
    const parts = name.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export function TeacherHeader() {
    const teacher = useTeacherStore((state) => state.data)
    const status = teacher ? statusConfig[teacher.status] : null;
    const openDialog = useTeacherStore((state) => state.openDialog)
    const {isOnline} = useNetwork();

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 ring-2 ring-border">
                            <AvatarImage src={teacher?.image} alt={teacher?.name}/>
                            <AvatarFallback
                                className="text-3xl font-semibold">{initials(teacher?.name ?? "")}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
                                    {capitalizeFirstLetter(teacher?.name)}
                                </h1>
                                <Badge
                                    variant="outline"
                                    className={cn("border-0", status ? status.className : "")}
                                >
                                    {status ? status.label : null}
                                </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                  <Mail className="h-4 w-4"/> {teacher?.email}
                                </span>
                                <Separator orientation="vertical" className="h-4"/>
                                <span className="inline-flex items-center gap-1">
                                  <Phone
                                      className="h-4 w-4"/> {teacher?.phone ? revertPhoneNumber(teacher?.phone) : "-"}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="gap-2" asChild>
                            <Link href="/messages" aria-label="Notify teacher">
                                <Send className="h-4 w-4"/>
                            </Link>
                        </Button>
                        <Button
                            className="gap-2 cursor-pointer"
                            onClick={openDialog}
                            aria-label="Edit teacher"
                            disabled={!isOnline}
                        >
                            {!isOnline ? (
                                <p className="text-xs text-yellow-600 font-medium">
                                    Network error
                                </p>
                            ) : (
                                <>
                                    <Edit3 className="h-4 w-4"/> Edit Teacher
                                </>
                            )}
                        </Button>
                    </div>
                </div>
                <Separator/>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="space-y-1">
                        <div className="text-muted-foreground">National Identification Number</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <IdCard className="h-4 w-4"/> {teacher?.nida ? formatUserNida(teacher?.nida) : ""}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Address</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <MapPin className="h-4 w-4"/> {capitalizeFirstLetter(teacher?.address)}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Age</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <Cake className="h-4 w-4"/> {calculateAge(teacher?.dateOfBirth ?? "")} Years
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Gender</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            {teacher?.gender === "male" ? (
                                <>
                                    <Mars className="h-4 w-4"/> <p>{capitalizeFirstLetter(teacher?.gender)}</p>
                                </>
                            ) : (
                                <>
                                    <Venus className="h-4 w-4"/> <p>{capitalizeFirstLetter(teacher?.gender)}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
