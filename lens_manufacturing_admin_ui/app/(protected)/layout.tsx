"use client";
import {useSession} from "next-auth/react";
import { redirect, useRouter } from "next/navigation";
import { useState } from "react";
import Sidebar from "./_components/Sidebar";
import UserNavigation from "./_components/UserNavigation";
import TopHeader from "./_components/TopHeader";

interface ProtectedLayoutProps {
    children: React.ReactNode;
}

export default function ProtectedLayout({children}: {children: React.ReactNode}) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isCollapsed, setIsCollapsed] = useState(false);

    console.log("session", session);
    if(status === "loading"){
        return <div>Loading...</div>;
    }
    if(status === "unauthenticated" || !session){
        redirect("/login");
    }

    return(
        <div className="flex h-screen bg-gray-50">
            <div
                className={`${
                        isCollapsed ? 'w-20' : 'w-64'
                    } bg-white transition-all duration-300 ease-in-out border-r border-gray-200 flex flex-col`}
                style={{
                boxShadow: '0 4px 15px #667eea4d'
                }}
            >

                <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
                <UserNavigation/>
            </div>
            <main className="flex-1 flex flex-col overflow-hidden">
                <TopHeader/>
                {children}
            </main>
            
        </div>
    );
}