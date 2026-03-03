"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip, PieChart as RechartsPieChart } from "recharts";
import { Cell } from "recharts";

export default function OrderStatusDistribution({orderStatusData}: {orderStatusData: any[]}) {
    const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
    return (
        <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                        <PieChart className="h-5 w-5 text-purple-600" />
                        Order Status
                    </h2>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                        <Pie
                            data={orderStatusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {orderStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </RechartsPieChart>
                </ResponsiveContainer>
            </div>
    );
}