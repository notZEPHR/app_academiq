import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import Link from "next/link";
import {Route} from "next";
import {capitalizeFirstLetter, cn, formatTimeAgo} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";
import {useTourStore} from "@/lib/store/tour-store";

interface Data {
    id?: string;
    title: string;
    description?: string;
    link?: string;
}

type InfoCardProps = {
    type: "activities" | "events" | "actions";
    heading: string;
    data?: Data[];
}

const InfoCards = ({type, heading, data}: InfoCardProps) => {
    const hasData = data && data.length > 0;
    const isActive = useTourStore((state) => state.isActive)

    return (
        <div>
            <Card className="h-full">
                <CardHeader>
                    <CardTitle>{heading}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className={cn("space-y-4", type === "actions" && "flex flex-col")}>
                        {hasData ? (
                            data.map((item, index) => (
                                type === "activities" || type === "events" ? (
                                    <div key={`${item.title}-${index}`} className="flex items-center gap-4">
                                        {type === "activities" && (
                                            <div className="relative flex h-2 w-2">
                                                <Badge
                                                    className="absolute inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0 animate-ping"/>
                                                <Badge
                                                    className="relative inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{capitalizeFirstLetter(item.title)}</p>
                                            {type === "activities" && (
                                                <p className="text-xs text-muted-foreground">{formatTimeAgo(item.description)}</p>
                                            )}

                                            {type === "events" && (
                                                <p className="text-xs text-muted-foreground">{item.description}</p>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <Link
                                        key={item.link}
                                        href={isActive ? "" as Route : item.link as Route}
                                        className="w-full text-left text-sm hover:text-primary"
                                    >
                                        {item.title}
                                    </Link>
                                )
                            ))
                        ) : (
                            <>
                                {type === "activities" && ("No recent activities")}
                                {type === "events" && ("No upcoming events")}
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default InfoCards