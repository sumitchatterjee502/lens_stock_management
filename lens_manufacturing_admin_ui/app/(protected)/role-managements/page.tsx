'use client';
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import ListOfRoles from "./_components/ListOfRoles";

const RoleManagementsPage = () => {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader title="Role Management" description="Role Management" />
                <ListOfRoles />
            </RightSideWraper>
        </div>
    )
}

export default RoleManagementsPage;