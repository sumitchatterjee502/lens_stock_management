"use client";

import { BarChart, ResponsiveContainer } from "recharts";
import { LineChart } from "recharts";
import { CartesianGrid } from "recharts";
import { XAxis } from "recharts";
import { YAxis } from "recharts";
import { Tooltip } from "recharts";
import { Legend } from "recharts";
import { Line } from "recharts";

export default function SalesTrendChart({salesData}: {salesData: any[]}) {
    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                    <BarChart className="h-5 w-5 text-purple-600" />
                    Sales Trend
                </h2>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: '#fff', 
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px'
                        }} 
                    />
                    <Legend />
                    <Line 
                        type="monotone" 
                        dataKey="sales" 
                        stroke="#667eea" 
                        strokeWidth={2}
                        name="Sales ($)"
                    />
                    <Line 
                        type="monotone" 
                        dataKey="orders" 
                        stroke="#764ba2" 
                        strokeWidth={2}
                        name="Orders"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}