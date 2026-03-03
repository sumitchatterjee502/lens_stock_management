'use client';
import { Eye, Edit, Trash2, MoreVertical, ChevronRight, ChevronLeft } from "lucide-react";

const DataTableContent = ({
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
    tableHeader: { label: string, key: string }[],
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
    return (
        <>
        <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                 
                    {tableHeader.map((header) => (
                      <th 
                        key={header.key}
                        className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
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
                    {/* <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id as number)}
                        onChange={() => handleSelectItem(item.id)}
                        className="w-4 h-4 text-[#667eea] border-gray-300 rounded focus:ring-[#667eea]"
                      />
                    </td> */}
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      #{item.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center mr-3">
                          <span className="text-white text-xs font-medium">
                            {item.name.split(' ').map((n: any) => n[0]).join('')}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.email || item.code}
                    </td>
                    {item.image || item.role ? (
                      <>
                        <td className="px-6 py-4">
                          {item.image ? (
                            <div className="flex items-center">
                              <img 
                                src={item.image.startsWith('http') ? item.image : `${process.env.NEXT_PUBLIC_API_URL}${item.image}`}
                                alt={item.name || 'Category image'} 
                                className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                                onError={(e) => {
                                  // Replace with placeholder on error
                                  const target = e.target as HTMLImageElement;
                                  target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239ca3af" font-size="10"%3ENo img%3C/text%3E%3C/svg%3E';
                                }}
                              />
                            </div>
                          ) : (
                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                              {item.role}
                            </span>
                          )}
                        </td>
                      </>
                    ) : null}
                  

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(item.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </td>
                    {/* <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {item.amount}
                    </td> */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(item.status)}`}>
                        {getStatusIcon(item.status)}
                        <span className="capitalize">{item.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {showViewAdminForm && (
                          <button
                            type="button"
                            className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                            onClick={() => item?.id != null && showViewAdminForm(Number(item.id))}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4 text-gray-600 group-hover:text-blue-500" />
                          </button>
                        )}
                        {showUpdateAdminForm && (
                          <button
                            type="button"
                            className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                            onClick={() => item?.id != null && showUpdateAdminForm(Number(item.id))}
                            title="Edit"
                          >
                            <Edit className="w-4 h-4 text-gray-600 group-hover:text-[#667eea]" />
                          </button>
                        )}
                        {showDeleteAdminForm && (
                          <button
                            type="button"
                            className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                            onClick={() => showDeleteAdminForm(item?.id)}
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-gray-600 group-hover:text-red-500" />
                          </button>
                        )}
                      </div>
                    </td>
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

export default DataTableContent;