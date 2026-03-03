"use client";

import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import ListofOrder from "./_components/ListofOrder";

export default function OrdersPage() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Orders" description="Order management" />
                <ListofOrder />
            </RightSideWraper>
        </div>
    );
};