"use client";

import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import SubCategoriesList from "./_components/SubCategoriesList";

const SubCategoriesPage = () => {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader 
                    title="Sub Categories" 
                    description="Sub Categories" 
                />

                <SubCategoriesList />
            </RightSideWraper>
        </div>
    )
}

export default SubCategoriesPage;