'use client'

import React from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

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
}

const AnalyticsCharts = ({
                             title,
                             description,
                             type,
                             barData = [],
                             pieData = [],
                             stackedBarData = [],
                             lineData = []
                         }: ChartProps) => {
    return (
        <div>
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        {type === 'bar-chart' && (
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>
                                <Bar dataKey="students" fill="#6C5CE7"/>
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
                            </PieChart>
                        )}

                        {type === "stacked-bar-chart" && (
                            <BarChart data={stackedBarData}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="year"/>
                                <YAxis/>
                                <Tooltip/>

                                <Bar dataKey="A" stackId="grades" fill="#2ecc71"/>
                                <Bar dataKey="B" stackId="grades" fill="#3498db"/>
                                <Bar dataKey="C" stackId="grades" fill="#f1c40f"/>
                                <Bar dataKey="D" stackId="grades" fill="#e67e22"/>
                                <Bar dataKey="F" stackId="grades" fill="#e74c3c"/>
                            </BarChart>
                        )}

                        {type === "line-chart" && (
                            <LineChart data={lineData}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="year"/>
                                <YAxis/>
                                <Tooltip/>
                                <Line
                                    type="monotone"
                                    dataKey="averageScore"
                                    stroke="#6C5CE7"
                                    strokeWidth={2}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="passRate"
                                    stroke="#000000"
                                    strokeWidth={2}
                                />
                            </LineChart>
                        )}
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    )
}
export default AnalyticsCharts
