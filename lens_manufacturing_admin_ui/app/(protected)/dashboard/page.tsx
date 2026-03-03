"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { 
    Package, 
    Tags, 
    ShoppingCart, 
    Clock, 
    TrendingUp,
    BarChart3,
    PieChart,
    Activity
} from "lucide-react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import { getListOfCategories } from "@/lib/api/CategoryManagement";
import { getProductsCount, getProductsCountByCategory } from "@/lib/api/ProductManagement";
import { toast } from "react-toastify";
import StatCards from "./_components/StatCards";
import SalesTrendChart from "./_components/SalesTrendChart";
import OrderStatusDistribution from "./_components/OrderStatusDistribution";

interface DashboardStats {
    stock: number;
    categories: number;
    orders: number;
    inHold: number;
    previousBusiness: number;
}

interface ChartData {
    name: string;
    value?: number;
    sales?: number;
    orders?: number;
    [key: string]: string | number | undefined;
}

const DashboardPage = () => {
    const { data: session } = useSession();
    const [stats, setStats] = useState<DashboardStats>({
        stock: 0,
        categories: 0,
        orders: 0,
        inHold: 0,
        previousBusiness: 0,
    });
    const [loading, setLoading] = useState(true);
    const [salesData, setSalesData] = useState<ChartData[]>([]);
    const [categoryData, setCategoryData] = useState<ChartData[]>([]);
    const [orderStatusData, setOrderStatusData] = useState<ChartData[]>([]);

    // Mock data for orders and business trends (replace with real API calls when available)
    const generateMockSalesData = (): ChartData[] => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months.map((month, index) => ({
            name: month,
            sales: Math.floor(Math.random() * 5000) + 2000,
            orders: Math.floor(Math.random() * 100) + 50,
        }));
    };

    const generateMockOrderStatusData = (): ChartData[] => {
        return [
            { name: 'Completed', value: 45 },
            { name: 'Pending', value: 25 },
            { name: 'In Hold', value: 15 },
            { name: 'Cancelled', value: 15 },
        ];
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!session) return;

            const token = (session as any)?.accessToken as string | undefined;
            if (!token) return;

            setLoading(true);
            try {
                // Fetch real data for categories
                const categoriesResponse = await getListOfCategories(token);
                const categoriesCount = categoriesResponse?.data?.responseData?.length || 0;

                // Fetch real data for total stock (products count)
                let totalStock = 0;
                try {
                    const countResponse = await getProductsCount(token);
                    if (countResponse?.data?.responseData?.count != null) {
                        totalStock = Number(countResponse.data.responseData.count);
                    }
                } catch (error) {
                    console.error('Error fetching products count:', error);
                    totalStock = 0;
                }

                // Mock data for orders (replace with real API when available)
                const mockOrders = Math.floor(Math.random() * 200) + 100;
                const mockInHold = Math.floor(mockOrders * 0.15);
                const mockPreviousBusiness = Math.floor(Math.random() * 50000) + 30000;

                setStats({
                    stock: totalStock,
                    categories: categoriesCount,
                    orders: mockOrders,
                    inHold: mockInHold,
                    previousBusiness: mockPreviousBusiness,
                });

                // Generate chart data
                setSalesData(generateMockSalesData());
                setOrderStatusData(generateMockOrderStatusData());

                // Category distribution data - fetch real count by category
                try {
                    const countByCategoryResponse = await getProductsCountByCategory(token);
                    if (countByCategoryResponse?.data?.responseData && Array.isArray(countByCategoryResponse.data.responseData)) {
                        const categoryDistribution = countByCategoryResponse.data.responseData.map((item: any) => ({
                            name: item.categoryName || item.categoryCode || 'Unnamed',
                            value: item.count || 0,
                        }));
                        setCategoryData(categoryDistribution);
                    } else {
                        // Fallback to mock data if API fails or returns unexpected format
                        if (categoriesResponse?.data?.responseData) {
                            const categoryDistribution = categoriesResponse.data.responseData
                                .slice(0, 5)
                                .map((cat: any) => ({
                                    name: cat.name || 'Unnamed',
                                    value: Math.floor(Math.random() * 100) + 20,
                                }));
                            setCategoryData(categoryDistribution);
                        }
                    }
                } catch (error) {
                    console.error('Error fetching products count by category:', error);
                    // Fallback to mock data if API fails
                    if (categoriesResponse?.data?.responseData) {
                        const categoryDistribution = categoriesResponse.data.responseData
                            .slice(0, 5)
                            .map((cat: any) => ({
                                name: cat.name || 'Unnamed',
                                value: Math.floor(Math.random() * 100) + 20,
                            }));
                        setCategoryData(categoryDistribution);
                    }
                }

            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [session]);

    const statCards = [
        {
            title: 'Total Stock',
            value: stats.stock.toLocaleString(),
            icon: Package,
            color: 'bg-blue-500',
            bgGradient: 'from-blue-500 to-blue-600',
        },
        {
            title: 'Categories',
            value: stats.categories,
            icon: Tags,
            color: 'bg-purple-500',
            bgGradient: 'from-purple-500 to-purple-600',
        },
        {
            title: 'Total Orders',
            value: stats.orders,
            icon: ShoppingCart,
            color: 'bg-green-500',
            bgGradient: 'from-green-500 to-green-600',
        },
        {
            title: 'In Hold',
            value: stats.inHold,
            icon: Clock,
            color: 'bg-orange-500',
            bgGradient: 'from-orange-500 to-orange-600',
        },
        {
            title: 'Previous Business',
            value: `$${stats.previousBusiness.toLocaleString()}`,
            icon: TrendingUp,
            color: 'bg-indigo-500',
            bgGradient: 'from-indigo-500 to-indigo-600',
        },
    ];

    const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 overflow-y-auto h-full">
            {/* Header */}
            {/* <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
                </div>
            </div> */}

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Stat Cards */}
                <StatCards statCards={statCards} />
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Trend Chart */}
                <SalesTrendChart salesData={salesData} />

                {/* Order Status Distribution */}
                <OrderStatusDistribution orderStatusData={orderStatusData} />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Distribution */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                            <Activity className="h-5 w-5 text-purple-600" />
                            Category Distribution
                        </h2>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={categoryData}>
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
                            <Bar dataKey="value" fill="#667eea" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Monthly Orders */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-purple-600" />
                            Monthly Orders
                        </h2>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={salesData}>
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
                            <Bar dataKey="orders" fill="#764ba2" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Activity or Summary Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Stock Status</p>
                        <p className="text-lg font-semibold text-blue-700">
                            {stats.stock > 1000 ? 'Good' : stats.stock > 500 ? 'Moderate' : 'Low'}
                        </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Order Completion Rate</p>
                        <p className="text-lg font-semibold text-green-700">
                            {Math.round(((stats.orders - stats.inHold) / stats.orders) * 100)}%
                        </p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Active Categories</p>
                        <p className="text-lg font-semibold text-purple-700">{stats.categories}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
