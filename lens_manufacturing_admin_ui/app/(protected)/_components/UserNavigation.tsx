import { User } from "lucide-react";

const UserNavigation = () => {
    return (
        <div className="border-t border-gray-200 p-4">
            <button className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-white" />
            </div>
            
                <div className="flex-1 text-left">
                <p className="text-sm font-medium text-gray-900">John Doe</p>
                <p className="text-xs text-gray-500">Admin</p>
                </div>
            
            </button>
        </div>
    )
}

export default UserNavigation;