'use client';
import { Search, Calendar, Filter, X } from "lucide-react";

const DatatableFilter = ({
    searchTerm, 
    setSearchTerm, 
    dateFrom, 
    setDateFrom, 
    dateTo, 
    setDateTo, 
    statusFilter, 
    setStatusFilter,
    statusOptions,
    filteredData,
    data,
    clearFilters
    }: {
        searchTerm: string, 
        setSearchTerm: (value: string) => void, 
        dateFrom: string, 
        setDateFrom: (value: string) => void, 
        dateTo: string, 
        setDateTo: (value: string) => void, 
        statusFilter: string, 
        setStatusFilter: (value: string) => void, 
        statusOptions: {
            value: string, 
            label: string
        }[], 
        filteredData: any[], 
        data: any[], 
        clearFilters: () => void
    }) => {

    return (
        <>
            <div 
                className="bg-white rounded-xl p-4 mb-5"
                style={{ boxShadow: '0 4px 15px #667eea4d' }}
            >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Search */}
                    <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                            type="text"
                            placeholder="Search by name, email, or role..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Date From */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            From Date
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Date To */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            To Date
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    {statusOptions && statusOptions.length > 0 && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent appearance-none bg-white"
                            >
                            {statusOptions.map(option => (
                                <option key={option.value} value={option.value}>
                                {option.label}
                                </option>
                            ))}
                            </select>
                        </div>
                    </div>
                    )}
                </div>

                {/* Filter Actions */}
                <div className="flex items-center justify-between mt-4 pt-2 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                        Showing <span className="font-medium text-gray-900">{filteredData.length}</span> results
                        {(searchTerm || dateFrom || dateTo || statusFilter !== 'all') && (
                            <span className="ml-2">
                            (filtered from <span className="font-medium">{data.length}</span> total)
                            </span>
                        )}
                    </div>
                    <button
                        onClick={clearFilters}
                        className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-4 h-4" />
                        <span>Clear Filters</span>
                    </button>
                </div>
            </div>
        </>
    )
}

export default DatatableFilter;