import React from 'react'
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

type Stat = {
    title: string;
    value: string;
    change: string;
}

interface CardProps {
    stat: Stat;
    Icon: React.ComponentType<{ className?: string }>;
}

const StatsCards = ({stat, Icon}: CardProps) => {
    return (
        <div>
            <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        {stat.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    {/*<p className="text-xs text-muted-foreground">*/}
                    {/*    <span className="text-green-600">{stat.change}</span> from*/}
                    {/*    last month*/}
                    {/*</p>*/}
                </CardContent>
            </Card>
        </div>
    )
}
export default StatsCards
