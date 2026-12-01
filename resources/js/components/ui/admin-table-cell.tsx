import React from "react";

export type AdminTableCellRecordT = {
    children: React.ReactNode
}

export interface AdminTableCellProps {
    heading: string,
    records: AdminTableCellRecordT[]
}

export default function AdminTableCell({heading,records} : AdminTableCellProps) {
    return (
        <div className="flex flex-col gap-4 justify-between">
            <p className="first-letter:capitalize text-md text-nowrap">{heading}</p>
            {records.map((r,i) => (
                <React.Fragment key={`${r} ${i}`}>
                    {r.children}
                </React.Fragment>
            ))}
        </div>
    )
}