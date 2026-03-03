"use client";
import Image from "next/image";
import logo from "@/public/images/logo.png";
import File_Icon from "@/components/shared/icons/File_Icon";
import Analytics_Icon from "@/components/shared/icons/Analytics_Icon";
import Shield_Icon from "@/components/shared/icons/Shield_Icon";

const LeftSide = () => {
  return (
    <div className="flex-1 bg-gradient-to-br from-[#667eea] to-[#764ba2] p-10 md:p-[60px_40px] text-white flex flex-col justify-center items-center text-center relative">
            <div className="absolute w-[200%] h-[200%] bg-[radial-gradient(circle,_rgba(255,255,255,0.1)_0%,_transparent_70%)] -top-1/2 -left-1/2 animate-pulse-custom"></div>
            
            <div className="relative z-10 mb-[30px]">
                <div className="w-[120px] h-[120px] bg-white rounded-full flex items-center justify-center mx-auto mb-5 shadow-[0_10px_30px_rgba(0,0,0,0.2)]">
                    
                    <Image 
                        src={logo} 
                        alt="Vimco" 
                        width={120} 
                        height={150} 
                        className="rounded-full"
                    />
                </div>
                <h1 className="text-[32px] mb-[15px] font-bold tracking-tight">Vimco</h1>
                <p className="text-base opacity-95 leading-relaxed">Professional Lens Inventory Management System</p>
            </div>

            <div className="mt-10 relative z-10 hidden md:block">
                <div className="flex items-center mb-5 text-left">
                    <div className="w-10 h-10 bg-white/20 rounded-[10px] flex items-center justify-center mr-[15px] flex-shrink-0">
                        <File_Icon />
                    </div>
                    <div>
                        <strong>Real-time Tracking</strong><br />
                        <small>Monitor inventory levels instantly</small>
                    </div>
                </div>
                <div className="flex items-center mb-5 text-left">
                    <div className="w-10 h-10 bg-white/20 rounded-[10px] flex items-center justify-center mr-[15px] flex-shrink-0">
                        <Analytics_Icon />
                    </div>
                    <div>
                        <strong>Analytics & Reports</strong><br />
                        <small>Comprehensive business insights</small>
                    </div>
                </div>
                <div className="flex items-center mb-5 text-left">
                    <div className="w-10 h-10 bg-white/20 rounded-[10px] flex items-center justify-center mr-[15px] flex-shrink-0">
                        <Shield_Icon />
                    </div>
                    <div>
                        <strong>Secure & Reliable</strong><br />
                        <small>Enterprise-grade security</small>
                    </div>
                </div>
            </div>
        </div>
  )
}

export default LeftSide