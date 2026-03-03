'use client';
import { Download, Plus, Upload } from "lucide-react";

const DataTableHeaderActions = ({ 
    selectedItems, 
    setShowAddModal,
    title,
    description,
    exportButton = true,
    addButtonText,
    importButtonText,
    onImportClick
}: { 
    selectedItems: number[], 
    setShowAddModal: (show: boolean) => void,
    title: string,
    description: string,
    exportButton: boolean,
    addButtonText: string,
    importButtonText?: string,
    onImportClick?: () => void
  }) => {

    return (
        <>
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-bold text-gray-900">All Records</h2>
              {selectedItems.length > 0 && (
                <span className="px-3 py-1 bg-[#667eea] text-white text-sm rounded-full">
                  {selectedItems.length} selected
                </span>
              )}
            </div>
            <div className="flex items-center space-x-3">
              {exportButton && (
                <button className="cursor-pointer hover:bg-gray-50 transition-colors flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg">
                  <Download className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-700 font-medium">Export</span>
                </button>
              )}
              {importButtonText && onImportClick && (
                <button
                  type="button"
                  onClick={onImportClick}
                  className="cursor-pointer hover:bg-gray-50 transition-colors flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium"
                >
                  <Upload className="w-4 h-4 text-gray-600" />
                  <span>{importButtonText}</span>
                </button>
              )}
              {addButtonText && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="cursor-pointer flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white rounded-lg hover:shadow-lg transition-all"
                  style={{ boxShadow: '0 4px 15px #667eea4d' }}
                >
                  <Plus className="w-4 h-4" />
                  <span className="font-medium">{addButtonText}</span>
                </button>
              )}
            </div>
          </div>
        </>
    )
}

export default DataTableHeaderActions;