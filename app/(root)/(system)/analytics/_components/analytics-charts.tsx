'use client'

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import {Skeleton} from "@/components/ui/skeleton";

interface BarData {
    name: string;
    students: number;
    teachers: number;
}

interface PieData {
    name: string;
    value: number;
    color: string;

    [key: string]: string | number;
}

interface StackedBarData {
    year: string;
    A: number;
    B: number;
    C: number;
    D: number;
    F: number;
}

interface LineData {
    year: string;
    averageScore: number;
    passRate: number;
    enrollment: number;
}

interface ChartProps {
    title: string;
    description: string;
    type: "bar-chart" | "pie-chart" | "stacked-bar-chart" | "line-chart";
    barData?: BarData[];
    pieData?: PieData[];
    stackedBarData?: StackedBarData[];
    lineData?: LineData[];
    loading?: boolean;
}

const AnalyticsCharts = ({
                             title,
                             description,
                             type,
                             barData = [],
                             pieData = [],
                             stackedBarData = [],
                             lineData = [],
                             loading = false
                         }: ChartProps) => {
    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <Skeleton className="h-[300px] w-full mb-4"/>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            {type === 'bar-chart' && (
                                <BarChart data={barData} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis fontSize={12} tickLine={false} axisLine={false}/>
                                    <Tooltip/>
                                    <Legend verticalAlign="top" height={36}/>
                                    <Bar dataKey="students" name="Students" fill="#6C5CE7" radius={[4, 4, 0, 0]}/>
                                    <Bar dataKey="teachers" name="Teachers" fill="#A29BFE" radius={[4, 4, 0, 0]}/>
                                </BarChart>
                            )}

                            {type === 'pie-chart' && (
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({name, percent}) =>
                                            `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                                        }
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color}/>
                                        ))}
                                    </Pie>
                                    <Tooltip/>
                                    <Legend verticalAlign="bottom" height={36}/>
                                </PieChart>
                            )}

                            {type === "stacked-bar-chart" && (
                                <BarChart data={stackedBarData} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                    <XAxis dataKey="year" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis fontSize={12} tickLine={false} axisLine={false}/>
                                    <Tooltip/>
                                    <Legend verticalAlign="top" height={36}/>
                                    <Bar dataKey="A" stackId="grades" fill="#2ecc71" radius={[0, 0, 0, 0]}/>
                                    <Bar dataKey="B" stackId="grades" fill="#3498db" radius={[0, 0, 0, 0]}/>
                                    <Bar dataKey="C" stackId="grades" fill="#f1c40f" radius={[0, 0, 0, 0]}/>
                                    <Bar dataKey="D" stackId="grades" fill="#e67e22" radius={[0, 0, 0, 0]}/>
                                    <Bar dataKey="F" stackId="grades" fill="#e74c3c" radius={[4, 4, 0, 0]}/>
                                </BarChart>
                            )}

                            {type === "line-chart" && (
                                <LineChart data={lineData} margin={{top: 20, right: 30, left: 20, bottom: 5}}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                    <XAxis dataKey="year" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis fontSize={12} tickLine={false} axisLine={false}/>
                                    <Tooltip/>
                                    <Legend verticalAlign="top" height={36}/>
                                    <Line
                                        type="monotone"
                                        dataKey="averageScore"
                                        name="Average Score"
                                        stroke="#6C5CE7"
                                        strokeWidth={2}
                                        dot={{r: 4}}
                                        activeDot={{r: 6}}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="passRate"
                                        name="Pass Rate"
                                        stroke="#00cec9"
                                        strokeWidth={2}
                                        dot={{r: 4}}
                                        activeDot={{r: 6}}
                                    />
                                </LineChart>
                            )}
                        </ResponsiveContainer>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
export default AnalyticsCharts
