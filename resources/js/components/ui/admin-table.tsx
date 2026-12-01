import AdminTableCell, { AdminTableCellProps } from "./admin-table-cell";

interface AdminTableProps {
    colsCount: number,
    adminTableCells: AdminTableCellProps[]
}
const tailwindColsStyles: string[] = [
    "grid-cols-[repeat(1,_auto)]",
    "grid-cols-[repeat(2,_auto)]",
    "grid-cols-[repeat(3,_auto)]",
    "grid-cols-[repeat(4,_auto)]",
    "grid-cols-[repeat(5,_auto)]",
    "grid-cols-[repeat(6,_auto)]",
    "grid-cols-[repeat(7,_auto)]",
    "grid-cols-[repeat(8,_auto)]",
    "grid-cols-[repeat(9,_auto)]",
    "grid-cols-[repeat(10,_auto)]",
    "grid-cols-[repeat(11,_auto)]",
    "grid-cols-[repeat(12,_auto)]",
    "grid-cols-[repeat(13,_auto)]",
    "grid-cols-[repeat(14,_auto)]",
    "grid-cols-[repeat(15,_auto)]",
];

export default function AdminTable({ colsCount,adminTableCells }: AdminTableProps) {
    return (

        <div className={`card grid justify-between ${tailwindColsStyles[colsCount]} gap-8 overflow-x-auto`}>
            {adminTableCells.map((c,i) => (
                <AdminTableCell 
                    key={`${c} ${i}`}
                    heading={c.heading}
                    records={c.records}
                />
            ))}
        </div>

    )
}