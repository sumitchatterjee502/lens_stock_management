import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import CategoriesList from "./_components/CategoriesList";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";

const CategoriesPage = () => {
    return (
        <div className="p-4 overflow-x-auto">
            <RightSideWraper>
                <DatatableHeader 
                    title="Categories" 
                    description="Categories" 
                />
                <CategoriesList />
                
            </RightSideWraper>
        </div>
    )
}

export default CategoriesPage;