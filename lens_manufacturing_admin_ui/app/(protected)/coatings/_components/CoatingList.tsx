import DataTableContent from "@/components/Slice/UI/DataTableContent";
import DataTableHeaderActions from "@/components/Slice/UI/DataTableHeaderActions";
import { deleteCoating, getListOfCoatings } from "@/lib/api/Coating";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import AddNewCoatingForm from "./AddNewCoatingForm";
import UpdateCoatingForm from "./UpdateCoatingForm";
import GetStatusIcon from "@/components/shared/Status/GetStatusIcon";
import GetStatusColor from "@/components/shared/Status/GetStatusColor";

export default function CoatingList() { 
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [currentData, setCurrentData] = useState<any[]>([]);
    const [tableHeader, setTableHeader] = useState<{ label: string, key: string }[]>([]);
    const [itemsPerPage, setItemsPerPage] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [startIndex, setStartIndex] = useState<number>(0);
    const [endIndex, setEndIndex] = useState<number>(0);
    const [filteredData, setFilteredData] = useState<any[]>([]);
    const [showAddCoatingFormData, setShowAddCoatingFormData] = useState<boolean>(false);
    const [showUpdateCoatingFormData, setShowUpdateCoatingFormData] = useState<boolean>(false);
    const [showDeleteCoatingFormData, setShowDeleteCoatingFormData] = useState<boolean>(false);
    const [updateCoatingId, setUpdateCoatingId] = useState<number>(0);
    const [deleteCoatingId, setDeleteCoatingId] = useState<number>(0);
    const [coatings, setCoatings] = useState<any[]>([]);
    const isFetchingRef = useRef(false);
    const { data: session } = useSession();
    const token = (session as any)?.accessToken as string | undefined;
    const userPermissions = useMemo(
        () => (session as any)?.permissions ?? (session as any)?.admin?.permissions ?? [],
        [session]
    );
    const canEditCoating = useMemo(() => userPermissions.some((p: { name: string }) => p.name === 'coating:update'), [userPermissions]);
    const canDeleteCoating = useMemo(() => userPermissions.some((p: { name: string }) => p.name === 'coating:delete'), [userPermissions]);

    const showUpdateCoatingForm = (id: number) => {
        setShowUpdateCoatingFormData(true);
        setUpdateCoatingId(id);
    }
    const showDeleteCoatingForm = async (id: number) => {
        setShowDeleteCoatingFormData(true);
        setDeleteCoatingId(id);
        if (!token) {
            toast.error('Please login to delete coating');
            return;
        }
        try {
            const response = await deleteCoating(id, token as string);
            if (response.status === 200) {
                toast.success('Coating deleted successfully');
                fetchCoatings();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error deleting coating:', error);
            toast.error('Failed to delete coating');
        } finally {
            setShowDeleteCoatingFormData(false);
            setDeleteCoatingId(0);
        }
    }
    const fetchCoatings = useCallback(async (fetchNewData: boolean = false) => {
        if (!token) return;
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;
        try {
            const response = await getListOfCoatings(token as string);
            if (response.status === 200) {
                const coatings = response.data.responseData;
                const coatingsData: any[] = [];
                coatings.forEach((coating: any) => {
                    coatingsData.push({
                        id: coating.id,
                        name: coating.name,
                        code: coating.code,
                        status: coating.status === true ? 'active' : 'inactive',
                        date: coating.createdAt,
                    });
                });
                setCoatings(coatingsData);
                toast.success(response.data.message);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error('Error fetching coatings:', error);
            toast.error('Failed to fetch coatings');
        } finally {
            isFetchingRef.current = false;
        }
    }, []);
    useEffect(() => {
        fetchCoatings();
    }, [fetchCoatings]);

    const coatingsTableHeader = [
        { label: 'ID', key: 'id' },
        { label: 'Name', key: 'name' },
        { label: 'Code', key: 'code' },
        { label: 'Date', key: 'date' },
        { label: 'Status', key: 'status' },
        { label: 'Action', key: 'action' },
    ];

    const handleSelectAll = () => {};
    const handleSelectItem = () => {};
    const getStatusIcon = (status: string) => {
        return GetStatusIcon(status);
      };
    
      const getStatusColor = (status: string) => {
        return GetStatusColor(status);
      };
    
    return (
        <div 
          className="bg-white rounded-xl overflow-hidden"
          style={{ boxShadow: '0 4px 15px #667eea4d' }}
        >

            <DataTableHeaderActions
                selectedItems={selectedItems}
                setShowAddModal={setShowAddCoatingFormData}
                title="All Coatings"
                description="Coatings"
                exportButton={false}
                addButtonText="Add New Coating"
            />
            <DataTableContent
                tableHeader={coatingsTableHeader}
                selectedItems={selectedItems}
                currentData={coatings}
                handleSelectAll={handleSelectAll}
                handleSelectItem={handleSelectItem}
                getStatusIcon={getStatusIcon}
                getStatusColor={getStatusColor}
                itemsPerPage={itemsPerPage}
                setItemsPerPage={setItemsPerPage}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalPages={totalPages}
                startIndex={startIndex}
                endIndex={endIndex}
                filteredData={filteredData}
                showUpdateAdminForm={canEditCoating ? showUpdateCoatingForm : undefined}
                showDeleteAdminForm={canDeleteCoating ? showDeleteCoatingForm : undefined}
            />


            {showAddCoatingFormData && (
                <AddNewCoatingForm
                    setShowAddCoatingForm={setShowAddCoatingFormData}
                    onAddSuccess={() => fetchCoatings(false)}
                />
            )}

            {showUpdateCoatingFormData && (
                <UpdateCoatingForm
                    id={updateCoatingId}
                    setShowUpdateCoatingForm={setShowUpdateCoatingFormData}
                    onUpdateSuccess={() => fetchCoatings(false)}
                />
            )}
        </div>
    );
};