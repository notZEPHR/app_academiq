'use client'

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import {EnrollmentData} from "@/types/utils";

interface ChartProps {
    title: string;
    description: string;
    type: "bar-chart" | "line-chart" | "stacked-bar-chart" | "stacked-application-bar-chart";
    data?: EnrollmentData[];
    dataKey: string | string[];
}

const Charts = ({title, description, type, data, dataKey}: ChartProps) => {
    const keys = Array.isArray(dataKey) ? dataKey : [dataKey];
    const lineColors = ["#6C5CE7", "#00B894", "#FD79A8", "#E17055"]
    const stackedBarColors = ["#00BC7D", "#FE9A00", "#FF2056"]

    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        {type === 'bar-chart' ? (
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>
                                {keys.map((key, index) => (
                                    <Bar key={index} dataKey={key} fill={lineColors[index % lineColors.length]}/>
                                ))}
                            </BarChart>
                        ) : type === 'stacked-bar-chart' ? (
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>

                                <Bar dataKey="present" stackId="attendance" fill={stackedBarColors[0]}/>
                                <Bar dataKey="late" stackId="attendance" fill={stackedBarColors[1]}/>
                                <Bar dataKey="absent" stackId="attendance" fill={stackedBarColors[2]}/>
                            </BarChart>
                        ) : type === 'stacked-application-bar-chart' ? (
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>

                                <Bar dataKey="accepted" stackId="count" fill={stackedBarColors[0]}/>
                                <Bar dataKey="rejected" stackId="count" fill={stackedBarColors[1]}/>
                                <Bar dataKey="pending" stackId="count" fill={stackedBarColors[2]}/>
                            </BarChart>
                        ) : (
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>
                                {keys.map((key, index) => (
                                    <Line
                                        key={index}
                                        type="monotone"
                                        dataKey={key}
                                        stroke={lineColors[index % lineColors.length]}
                                        strokeWidth={2}
                                    />
                                ))}
                            </LineChart>
                        )}
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    )
}
export default Charts
