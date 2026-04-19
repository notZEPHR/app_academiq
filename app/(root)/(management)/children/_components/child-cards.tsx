"use client";

import {Card, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {useRouter} from "next/navigation";
import {capitalizeFirstLetter} from "@/lib/utils";

interface ChildCardsProps {
    childItem: {
        id: string;
        name: string;
        class: string;
        image: string;
    };
}

export default function ChildCards({childItem}: ChildCardsProps) {
    const {push} = useRouter();

    return (
        <div className="cursor-pointer hover:shadow-lg relative min-w-[250px] rounded-3xl h-fit">
            <Card
                onClick={() => push(`/students/${childItem.id}`)}
                className="rounded-3xl cursor-pointer transition-all duration-300"
            >
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-18 w-18">
                            <AvatarImage src={childItem?.image || undefined} alt={childItem?.name}/>
                            <AvatarFallback>
                                {childItem.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-3">
                            <CardTitle>{capitalizeFirstLetter(childItem.name)}</CardTitle>
                            <CardDescription>{capitalizeFirstLetter(childItem.class)}</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                {/*<CardContent>*/}
                {/*    <div className="space-y-2">*/}
                {/*        <div className="flex items-center justify-between">*/}
                {/*  <span className="text-sm text-muted-foreground">*/}
                {/*    Current Grade*/}
                {/*  </span>*/}
                {/*            <Badge variant="default">{childItem.grade}</Badge>*/}
                {/*        </div>*/}
                {/*        <div className="flex items-center justify-between">*/}
                {/*            <span className="text-sm text-muted-foreground">Status</span>*/}
                {/*            <Badge variant="default">{childItem.status}</Badge>*/}
                {/*        </div>*/}
                {/*    </div>*/}
                {/*</CardContent>*/}
            </Card>
        </div>
    )
}
