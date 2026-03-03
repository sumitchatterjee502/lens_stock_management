"use client";

import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";

export default function ReportsPage() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Reports" description="Report management" />
            </RightSideWraper>
        </div>
    );
}