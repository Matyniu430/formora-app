import ActionBtn from "@/components/ui/action-btn";
import AdminTableActionBtn from "@/components/ui/admin-table-action-btn";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import AdminTableCellText from "@/components/ui/admin-table-cell-text";
import AdminTableInfoModal from "@/components/ui/admin-table-info-modal";
import AdminTableMediaModal from "@/components/ui/admin-table-media-modal";
import DropdownBtn from "@/components/ui/dropdown-btn";
import UpsertShopPositionModal from "@/components/ui/upsert-shop-position-modal";
import AdminTableLayout from "@/layouts/app/admin-table-layout";
import AppLayout from "@/layouts/app/app-layout";
import ClientTopBtnFlexLayout from "@/layouts/app/client-top-btn-flex-layout";
import { AdminTypePageShopPosition } from "@/types/admin";
import { createModalReducer, createSetModalToggle } from "@/utils/modals";
import { useReducer, useRef, useState } from "react";

type ModalType =
    | "image"
    | "description"
    | "edit"
    
export default function AdminShop() {
    const [searchValue, setSearchValue] = useState<string>('');
    const searchBarRef = useRef<HTMLInputElement>(null);
    const [addRecordModalToggle,setAddRecordModalToggle] = useState<boolean>(false);
    const initialRecords: AdminTypePageShopPosition[] = [
        {
            id: 1,
            name: "kreatyna",
            image: "/",
            description: "kreatyna jest ok",
            availability: 5,
            price: 60,
            reference: "kreatyna - 1"
        }
    ];
    const [records, setRecords] = useState<AdminTypePageShopPosition[]>(initialRecords);
    const modalReducer = createModalReducer<ModalType>();
    const [modalState, dispatch] = useReducer(modalReducer, {
        image: null,
        description: null,
        edit: null
    });
    const initialSortDropdownBtnList = ["dostępność (max-min)", "dostępność (min-max)", "cena (max-min)", "cena (min-max)"];
    const [sortDropdownBtnList, setSortDropdownBtnList] = useState<string[]>(initialSortDropdownBtnList);
    const [sortDropdownBtnListIndex, setSortDropdownBtnListIndex] = useState<number>(0);
    const setModalToggle = createSetModalToggle<ModalType>(dispatch);
    const adminTableCells: AdminTableCellProps[] = [
        {
            heading: "id",
            records: records.map((r) => {
                return {
                    children: <AdminTableCellText text={r.id.toString()} />
                }
            })
        },
        {
            heading: "nazwa",
            records: records.map((r) => {
                return {
                    children: <AdminTableCellText text={r.name.toString()} />
                }
            })
        },
        {
            heading: "obraz",
            records: records.map((r, i) => {
                return {
                    children:
                        <AdminTableMediaModal
                            modalIndex={modalState.image}
                            type="image"
                            src={r.image}
                            name={r.name}
                            setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                            index={i}
                        />
                }
            })
        },
        {
            heading: "opis",
            records: records.map((r, i) => {
                return {
                    children: <AdminTableInfoModal
                        setModalToggle={(modalType: string, index: number | null) => { setModalToggle(modalType as ModalType, index) }}
                        name={r.name}
                        modalIndex={modalState.description}
                        info={r.description}
                        type="description"
                        heading="opis"
                        index={i}
                    />
                }
            })
        },
        {
            heading: "dostępność",
            records: records.map((r) => {
                return {
                    children: <AdminTableCellText text={`${r.availability}`} />
                }
            })
        },
        {
            heading: "cena",
            records: records.map((r) => {
                return {
                    children: <AdminTableCellText text={`${r.price}zł`} />
                }
            })
        },
        {
            heading: "edycja",
            records: records.map((r, i) => {
                return {
                    children:
                        <>
                            <AdminTableActionBtn text="edytuj" action={() => { setModalToggle("edit", i) }} />
                            {modalState.edit === i ?
                                <UpsertShopPositionModal setModalToggle={() => { setModalToggle("edit", null) }} />
                                :
                                null}
                        </>
                }
            })
        }
    ]
    return (
        <AppLayout sidebarVariant="admin">
            <div className="flex flex-col gap-4">
                <AdminTableLayout
                    setSearchValue={setSearchValue}
                    colsCount={7}
                    cells={adminTableCells}
                    ref={searchBarRef}
                    heading="Sklep"
                >
                    <ClientTopBtnFlexLayout>
                        <DropdownBtn
                            list={sortDropdownBtnList}
                            initialValue="sortuj według"
                            initialOrder={initialSortDropdownBtnList}
                            setList={setSortDropdownBtnList}
                            setListIndex={setSortDropdownBtnListIndex}
                        />
                        <ActionBtn text="dodaj" action={() => {setAddRecordModalToggle(true)}} className=" text-center"/>
                        {addRecordModalToggle ? 
                            <UpsertShopPositionModal
                                setModalToggle={() => {setAddRecordModalToggle(false)}}
                            />
                            : null
                        }
                    </ClientTopBtnFlexLayout>
                </AdminTableLayout>
            </div>
        </AppLayout>
    )
}