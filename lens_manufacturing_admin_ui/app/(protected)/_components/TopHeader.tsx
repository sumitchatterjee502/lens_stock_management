import { Bell, LogOut  } from "lucide-react";
import { signOut } from "next-auth/react";

const TopHeader = () => {
    return (
        <>
            <header 
                className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6"
                style={{ boxShadow: '0 4px 15px #667eea4d' }}
                >
                <div className="flex items-center space-x-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                    {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" /> */}
                    {/* <input
                        type="text"
                        placeholder="Search..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                    /> */}
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>
                    <button 
                    onClick={() => signOut()}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 cursor-pointer">
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </header>
        </>
    )
}

export default TopHeader;