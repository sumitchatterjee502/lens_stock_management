'use client';
import DatatableHeader from "@/components/Slice/UI/DatatableHeader";
import RightSideWraper from "@/components/Slice/wraper/RightSideWraper";
import CoatingList from "./_components/CoatingList";

const CoatingsPage = () => {
    return (
        <>
            <div className="p-4 overflow-x-auto">
                <RightSideWraper>
                    <DatatableHeader title="Coatings" description="Coatings" />
                    <CoatingList />
                </RightSideWraper>
            </div>
        </>
    );
}

export default CoatingsPage;