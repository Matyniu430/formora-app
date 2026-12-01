import AdminTable from "@/components/ui/admin-table";
import { AdminTableCellProps } from "@/components/ui/admin-table-cell";
import Heading from "@/components/ui/heading";
import Paginator from "@/components/ui/paginator";
import SearchBar from "@/components/ui/search-bar";
import { Pagination } from "@/types";
import React from "react";

interface AdminTableLayout {
    heading: string,
    ref: React.RefObject<HTMLInputElement | null>,
    setSearchValue: React.Dispatch<React.SetStateAction<string>>,
    cells: AdminTableCellProps[],
    colsCount: number,
    children?: React.ReactNode,
    pagination?: Pagination
}

export default function AdminTableLayout({
    heading,
    ref,
    setSearchValue,
    cells,
    colsCount,
    children,
    pagination
} : AdminTableLayout) {
    return (
        <div className="flex flex-col gap-4">
            <Heading text={heading}/>
            {pagination ? <Paginator pagination={pagination}/> : null}
            <SearchBar
                ref={ref}
                setValue={setSearchValue}
                placeholder="szukaj..."
            />
            {children}
            <AdminTable colsCount={colsCount} adminTableCells={cells} />
            {pagination ? <Paginator pagination={pagination}/> : null}
        </div>
    )
}