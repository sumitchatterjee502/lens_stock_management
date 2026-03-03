'use client';
import { Search, X } from "lucide-react";

export type SearchFieldType = 'text' | 'select' | 'date' | 'number';

export interface SearchFieldOption {
    value: string | number;
    label: string;
}

export interface SearchField {
    key: string;
    label: string;
    type: SearchFieldType;
    placeholder?: string;
    options?: SearchFieldOption[];
    optionsKey?: string; // Key to get options from optionsData prop
    defaultValue?: string | number;
}

interface DatatableSearchProps {
    fields: SearchField[];
    searchParams: Record<string, any>;
    setSearchParams: (params: Record<string, any>) => void;
    onSearch: () => void;
    onClear: () => void;
    isSearching?: boolean;
    optionsData?: Record<string, any[]>; // e.g., { categories: [...], coatings: [...] }
    searchButtonText?: string;
    clearButtonText?: string;
    columns?: number; // Number of columns in grid (default: 6)
    showClearButton?: boolean;
}

const DatatableSearch = ({
    fields,
    searchParams,
    setSearchParams,
    onSearch,
    onClear,
    isSearching = false,
    optionsData = {},
    searchButtonText = 'Search',
    clearButtonText = 'Clear Filters',
    columns = 6,
    showClearButton = true,
}: DatatableSearchProps) => {
    const handleFieldChange = (key: string, value: any) => {
        setSearchParams({
            ...searchParams,
            [key]: value,
        });
    };

    const hasActiveFilters = () => {
        return fields.some(field => {
            const value = searchParams[field.key];
            return value !== '' && value !== null && value !== undefined && value !== field.defaultValue;
        }) || isSearching;
    };

    const getFieldOptions = (field: SearchField): SearchFieldOption[] => {
        if (field.options) {
            return field.options;
        }
        if (field.optionsKey && optionsData[field.optionsKey]) {
            return optionsData[field.optionsKey].map((item: any) => ({
                value: item.id || item.value,
                label: item.name || item.label || String(item),
            }));
        }
        return [];
    };

    const renderField = (field: SearchField) => {
        const value = searchParams[field.key] ?? field.defaultValue ?? '';
        const options = getFieldOptions(field);

        switch (field.type) {
            case 'text':
                return (
                    <input
                        type="text"
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                        value={value}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                    />
                );

            case 'number':
                return (
                    <input
                        type="number"
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                        value={value}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                    />
                );

            case 'date':
                return (
                    <input
                        type="date"
                        value={value}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                    />
                );

            case 'select':
                return (
                    <select
                        value={value}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                    >
                        <option value="">All {field.label}</option>
                        {options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                );

            default:
                return null;
        }
    };

    const getGridColsClass = () => {
        const colsMap: Record<number, string> = {
            2: 'grid grid-cols-1 md:grid-cols-2 gap-4',
            3: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
            4: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4',
            5: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4',
            6: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4',
        };
        return colsMap[columns] || 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4';
    };

    return (
        <div className="bg-white rounded-xl p-4 mb-5" style={{ boxShadow: '0 4px 15px #667eea4d' }}>
            <div className={getGridColsClass()}>
                {fields.map((field) => (
                    <div key={field.key}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            {field.label}
                        </label>
                        {renderField(field)}
                    </div>
                ))}

                {/* Search Button */}
                <div className="flex items-end">
                    <button
                        onClick={onSearch}
                        className="cursor-pointer w-full px-4 py-2.5 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
                        style={{ boxShadow: '0 4px 15px #667eea4d' }}
                    >
                        <Search className="w-5 h-5" />
                        {searchButtonText}
                    </button>
                </div>
            </div>

            {/* Clear Filters */}
            {showClearButton && hasActiveFilters() && (
                <div className="flex items-center justify-end mt-4 pt-4 border-t border-gray-200">
                    <button
                        onClick={onClear}
                        className="cursor-pointer flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-4 h-4" />
                        <span>{clearButtonText}</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default DatatableSearch;
