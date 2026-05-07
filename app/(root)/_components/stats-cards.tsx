import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {AdminStats} from "@/types/utils";
import {formatAmount} from "@/lib/utils";

const StatsCards = ({title, Icon, value}: AdminStats) => {
    return (
        <div>
            <Card key={title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        {title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatAmount(value)}</div>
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
