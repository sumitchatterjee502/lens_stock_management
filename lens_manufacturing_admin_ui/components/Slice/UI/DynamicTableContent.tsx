'use client';
import { Eye, Edit, Trash2, MoreVertical, ChevronRight, ChevronLeft } from "lucide-react";

const DynamicTableContent = ({
    tableHeader,
    selectedItems,
    currentData,
    handleSelectAll,
    handleSelectItem,
    getStatusIcon,
    getStatusColor,
    itemsPerPage,
    setItemsPerPage,
    currentPage,
    setCurrentPage,
    totalPages,
    startIndex,
    endIndex,
    filteredData,
    showUpdateAdminForm,
    showDeleteAdminForm,
    showViewAdminForm
}: {
    tableHeader: { label: string, key: string, width?: string }[],
    selectedItems: number[],
    currentData: any[],
    handleSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void,
    handleSelectItem: (id: number) => void,
    getStatusIcon: (status: string) => React.ReactNode,
    getStatusColor: (status: string) => string,
    itemsPerPage: number,
    setItemsPerPage: (value: number) => void,
    currentPage: number,
    setCurrentPage: (value: number) => void,
    totalPages: number,
    startIndex: number,
    endIndex: number,
    filteredData: any[],
    showUpdateAdminForm?: (id: number) => void,
    showDeleteAdminForm?: (id: number) => void,
    showViewAdminForm?: (id: number) => void
}) => {

    // Helper function to get width style for a column
    const getWidthStyle = (key: string) => {
        const headerConfig = tableHeader.find(h => h.key === key);
        return headerConfig?.width 
            ? { width: headerConfig.width, minWidth: headerConfig.width, maxWidth: headerConfig.width }
            : undefined;
    };

    // Render cell content based on field key
    const renderCell = (item: any, key: string) => {
        const value = item[key];
        const widthStyle = getWidthStyle(key);

        switch (key) {
            case 'id':
                return (
                    <td key={key} className="px-6 py-4 text-sm font-medium text-gray-900" style={widthStyle}>
                        #{value}
                    </td>
                );

            case 'name':
                return (
                    <td key={key} className="px-6 py-4" style={widthStyle}>
                        <div className="flex items-center">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center mr-3">
                                <span className="text-white text-xs font-medium">
                                    {String(value || '').split(' ').map((n: string) => n[0] || '').join('').slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{value || ''}</span>
                        </div>
                    </td>
                );

            case 'image': {
                let imageUrl = '';
                if (typeof value === 'string') imageUrl = value;
                else if (Array.isArray(value) && value.length > 0) {
                    const first = value[0];
                    imageUrl = typeof first === 'string' ? first : (first?.image && typeof first.image === 'string' ? first.image : '');
                }
                const src = imageUrl ? (imageUrl.startsWith('http') ? imageUrl : `${process.env.NEXT_PUBLIC_API_URL}${imageUrl}`) : '';
                return (
                    <td key={key} className="px-6 py-4" style={widthStyle}>
                        {src ? (
                            <div className="flex items-center">
                                <img 
                                    src={src}
                                    alt={item.name || item.subCategoryName || 'Image'} 
                                    className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="10"%3ENo img%3C/text%3E%3C/svg%3E';
                                    }}
                                />
                            </div>
                        ) : (
                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600">
                                No image
                            </span>
                        )}
                    </td>
                );
            }

            case 'role':
                return (
                    <td key={key} className="px-6 py-4" style={widthStyle}>
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                            {value || ''}
                        </span>
                    </td>
                );

            case 'date':
            case 'createdAt':
            case 'updatedAt':
                return (
                    <td key={key} className="px-6 py-4 text-sm text-gray-600" style={widthStyle}>
                        {value ? new Date(value).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                        }) : '-'}
                    </td>
                );

            case 'status':
                return (
                    <td key={key} className="px-6 py-4" style={widthStyle}>
                        <span className={`inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(value || '')}`}>
                            {getStatusIcon(value || '')}
                            <span className="capitalize">{value || ''}</span>
                        </span>
                    </td>
                );

            case 'action':
                return (
                    <td key={key} className="px-6 py-4" style={widthStyle}>
                        <div className="flex items-center space-x-2">
                            {showViewAdminForm && (
                                <button 
                                    className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                                    onClick={() => item?.id != null && showViewAdminForm(Number(item.id))}
                                    title="View Details"
                                >
                                    <Eye className="w-4 h-4 text-gray-600 group-hover:text-blue-500" />
                                </button>
                            )}

                            {showUpdateAdminForm && (
                            <button 
                                className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                                onClick={() => item?.id != null && showUpdateAdminForm(Number(item.id))}
                                title="Edit"
                            >
                                <Edit className="w-4 h-4 text-gray-600 group-hover:text-[#667eea]" />
                            </button>
                            )}

                            {showDeleteAdminForm && (
                            <button 
                                className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                                onClick={() => showDeleteAdminForm(item?.id)}
                                title="Delete"
                            >
                                <Trash2 className="w-4 h-4 text-gray-600 group-hover:text-red-500" />
                            </button>
                            )}
                        </div>
                    </td>
                );

            default:
                // Default rendering for other fields
                return (
                    <td 
                        key={key} 
                        className="px-6 py-4 text-sm text-gray-600"
                        style={widthStyle}>
                        {value !== null && value !== undefined ? String(value) : '-'}
                    </td>
                );
        }
    };

    return (
        <>
        <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                    {tableHeader.map((header) => (
                      <th 
                        key={header.key}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                        style={header.width ? { width: header.width, minWidth: header.width, maxWidth: header.width } : undefined}>
                        {header.label}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {currentData.map((item: any) => (
                  <tr 
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {tableHeader.map((header) => renderCell(item, header.key))}
                  </tr>
                ))}
              </tbody>
            </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">Show</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] text-sm"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-700">entries</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(currentPage > 1 ? currentPage - 1 : 1)}
                disabled={currentPage === 1}
                className="cursor-pointer p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>

              <div className="flex items-center space-x-1">
                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`cursor-pointer px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                          currentPage === page
                            ? 'bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white shadow-lg'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                        style={currentPage === page ? { boxShadow: '0 4px 15px #667eea4d' } : {}}
                      >
                        {page}
                      </button>
                    );
                  } else if (page === currentPage - 2 || page === currentPage + 2) {
                    return <span key={page} className="px-2 text-gray-500">...</span>;
                  }
                  return null;
                })}
              </div>

              <button
                onClick={() => setCurrentPage(currentPage < totalPages ? currentPage + 1 : totalPages)}
                disabled={currentPage === totalPages}
                className="cursor-pointer p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredData.length)} of {filteredData.length} entries
            </div>
        </div>
        </>
    )
}

export default DynamicTableContent;