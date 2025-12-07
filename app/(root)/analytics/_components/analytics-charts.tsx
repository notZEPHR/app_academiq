'use client'

import React from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";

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

interface ChartProps {
    title: string;
    description: string;
    type: "bar-chart" | "pie-chart";
    barData?: BarData[];
    pieData?: PieData[];
}

const AnalyticsCharts = ({title, description, type, barData = [], pieData = []}: ChartProps) => {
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
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3"/>
                                <XAxis dataKey="name"/>
                                <YAxis/>
                                <Tooltip/>
                                <Bar dataKey="students" fill="#6C5CE7"/>
                            </BarChart>
                        ) : (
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
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    )
}
export default AnalyticsCharts
