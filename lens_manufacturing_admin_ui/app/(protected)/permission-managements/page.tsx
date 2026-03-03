"use client";

import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import PermissionList from "./_components/PermissionList";

export default function PermissionManagements() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Permission Management" description="Permission Management" />
                <PermissionList />
            </RightSideWraper>
        </div>
    );
}