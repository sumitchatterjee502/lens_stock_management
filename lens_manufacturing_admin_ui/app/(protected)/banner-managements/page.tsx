"use client";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import ListOfBanner from "./_components/ListOfBanner";

export default function BannerManagement() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Banner Management" description="Banner Management" />
                <ListOfBanner />
            </RightSideWraper>
        </div>
    );
}