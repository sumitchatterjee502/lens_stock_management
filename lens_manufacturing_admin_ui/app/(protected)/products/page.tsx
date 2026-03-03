'use client';
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import ListOfProducts from "./_components/ListOfProducts";

export default function ProductsPage() {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader 
                    title="Products" 
                    description="Products" 
                />
                <ListOfProducts />  
            </RightSideWraper>
        </div>
    )
}