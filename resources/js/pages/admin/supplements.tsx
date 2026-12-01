import { handleDeleteItem } from "@/api/generics";
import { supplementsAPI } from "@/api/supplements";
import ActionBtn from "@/components/ui/action-btn";
import UpsertSupplementModal from "@/components/ui/upsert-supplement-modal";
import AdminTableActionBtn from "@/components/ui/admin-table-action-btn";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import AdminTableCellText from "@/components/ui/admin-table-cell-text";
import AdminTableInfoModal from "@/components/ui/admin-table-info-modal";
import AdminTableMediaModal from "@/components/ui/admin-table-media-modal";
import DropdownBtns from "@/components/ui/dropdown-btns";
import LoadingOverlay from "@/components/ui/loading-overlay";
import { DropdownBtnsContext } from "@/contexts/dropdownBtnsContext";
import { applyTimeOptions } from "@/data/supplement";
import { useFilter } from "@/hooks/use-filter";
import { useFilteredList } from "@/hooks/use-filtered-list";
import AdminCrudInfoFlexLayout from "@/layouts/app/admin-crud-info-flex-layout";
import AdminTableLayout from "@/layouts/app/admin-table-layout";
import AppLayout from "@/layouts/app/app-layout";
import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import { getPlainValue } from "@/utils/formatters";
import { createModalReducer, createSetModalToggle } from "@/utils/modals";
import { upsertItem } from "@/utils/modifiers";
import { useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AdminSupplement } from "@/types/admin/supplement";

type ModalType =
    | "image"
    | "howToUse"
    | "effects"
    | "edit"

interface SupplementsProps {
    initialSupplements: AdminSupplement[]
}

export default function Supplements({
    initialSupplements
}: SupplementsProps) {
    const [searchValue, setSearchValue] = useState<string>('');
    const searchBarRef = useRef<HTMLInputElement>(null);
    const [initialSupplementsArr, setInitialSupplementsArr] = useState<AdminSupplement[]>(initialSupplements);
    const [addSupplementModalToggle, setAddSupplementModalToggle] = useState<boolean>(false);

    const modalReducer = createModalReducer<ModalType>();
    const [modalState, dispatch] = useReducer(modalReducer, {
        image: null,
        howToUse: null,
        effects: null,
        edit: null
    });
    const {
        filteredItems: filteredSupplements,
        applyFilter
    } = useFilter(initialSupplementsArr);

    const filterSupplements = (arr: AdminSupplement[],searchValue: string): AdminSupplement[] => {
        const plainSearchValue = getPlainValue(searchValue);
        const filteredSupplementsArr = arr.filter(s => {
            const name = getPlainValue(s.name);
            const applyTime = getPlainValue(s.applyTime);
            if (name.includes(plainSearchValue) || applyTime.includes(plainSearchValue)) {
                return true;
            }
        });
        return filteredSupplementsArr;
    }
    const supplements = useFilteredList<AdminSupplement>({
        initialItems: initialSupplementsArr,
        filteredItems: filteredSupplements,
        filterFn: filterSupplements,
        searchValue: searchValue
    })
     const updateSupplements = (supplement: AdminSupplement) => {
        let supplementsArr = [...initialSupplementsArr];
        supplementsArr = upsertItem(supplementsArr, supplement, "id");
        setInitialSupplementsArr(supplementsArr);
    }
    const setModalToggle = createSetModalToggle<ModalType>(dispatch);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [crudInfo, setCrudInfo] = useState<string | undefined>();
   
    const adminTableCells: AdminTableCellProps[] = [
        {
            heading: "id",
            records: supplements.map((e) => {
                return {
                    children: <AdminTableCellText text={e.id.toString()} />
                }
            })
        },
        {
            heading: "nazwa",
            records: supplements.map((e) => {
                return {
                    children: <AdminTableCellText text={e.name.toString()} />
                }
            })
        },
        {
            heading: "obraz",
            records: supplements.map((e, i) => {
                return {
                    children:
                        <AdminTableMediaModal
                            modalIndex={modalState.image}
                            type="image"
                            src={e.imageFileSource as string}
                            name={e.name}
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            index={i}
                        />
                }
            })
        },
        {
            heading: "działanie",
            records: supplements.map((s, i) => {
                return {
                    children: <AdminTableInfoModal
                        setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                        name={s.name}
                        modalIndex={modalState.effects}
                        info={s.effects}
                        type="effects"
                        heading="działanie"
                        index={i}
                    />
                }
            })
        },
        {
            heading: "instrukcja",
            records: supplements.map((s, i) => {
                return {
                    children:
                        <AdminTableInfoModal
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            name={s.name}
                            modalIndex={modalState.howToUse}
                            info={s.howToUse}
                            type="howToUse"
                            heading="sposób użycia"
                            index={i}
                        />
                }
            })
        },
        {
            heading: "dawkowanie",
            records: supplements.map((s) => {
                return {
                    children: <AdminTableCellText text={s.dosage} />
                }
            })
        },
        {
            heading: "czas stosowania",
            records: supplements.map((s) => {
                return {
                    children: <AdminTableCellText text={s.applyTime} />
                }
            })
        },
        {
            heading: "edycja",
            records: supplements.map((s, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="edytuj" action={() => { setModalToggle("edit", i) }} />
                            {modalState.edit === i ?
                                <UpsertSupplementModal
                                    setCrudInfo={setCrudInfo}
                                    setIsLoading={setIsLoading}
                                    supplement={s}
                                    mode="edit"
                                    updateSupplements={updateSupplements}
                                    setModalToggle={() => { setModalToggle("edit", null) }}
                                />
                                :
                                null}
                        </>
                }
            })
        },
        {
            heading: "usuń",
            records: supplements.map((s) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="usuń" action={async () => {
                                await handleDeleteItem({
                                    apiFunc: supplementsAPI.delete,
                                    id: s.id,
                                    itemName: s.name,
                                    items: [...initialSupplements],
                                    setItems: setInitialSupplementsArr,
                                    setCrudInfo: setCrudInfo,
                                    setIsLoading: setIsLoading,
                                });
                            }} />
                        </>
                }
            })
        }
    ];

    return (
        <AppLayout sidebarVariant="admin">
            <AdminCrudInfoFlexLayout
                crudInfo={crudInfo}
                setCrudInfo={setCrudInfo}
            >
                <AdminTableLayout
                    setSearchValue={setSearchValue}
                    colsCount={9}
                    cells={adminTableCells}
                    ref={searchBarRef}
                    heading="suplementy"
                >
                    <DropdownBtnsContext value={{
                        items: supplements,
                        setItems: applyFilter,
                        indexes: [
                            {
                                label: "czas stosowania",
                                key: "applyTime"
                            }
                        ]
                    }}>
                        <ClientTopBtnFlexLayout>
                            <DropdownBtns dropdownConfigs={[{
                                label: "czas stosowania",
                                list: applyTimeOptions
                            }]} />
                            <ActionBtn text="dodaj" action={() => { setAddSupplementModalToggle(true) }} />
                            {addSupplementModalToggle ? <UpsertSupplementModal
                                setCrudInfo={setCrudInfo}
                                updateSupplements={updateSupplements}
                                setIsLoading={setIsLoading}
                                mode="create"
                                setModalToggle={() => { setAddSupplementModalToggle(false) }}
                            /> : null}
                        </ClientTopBtnFlexLayout>
                    </DropdownBtnsContext>
                </AdminTableLayout>
            </AdminCrudInfoFlexLayout>
            {createPortal(<LoadingOverlay isLoading={isLoading} />, document.body)}
        </AppLayout>
    )
}