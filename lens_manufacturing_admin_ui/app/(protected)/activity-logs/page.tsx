"use client";

import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";

export default function ActivityLogsPage() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Activity Logs" description="Activity Logs" />
            </RightSideWraper>
        </div>
    );
}