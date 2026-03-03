"use client";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import ListOfUser from "./_components/ListOfUsers";

export default function UsersPage() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Users" description="Users" />
                <ListOfUser />
            </RightSideWraper>
        </div>
    )
}