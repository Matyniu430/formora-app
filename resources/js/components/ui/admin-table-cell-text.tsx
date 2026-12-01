
interface AdminTableCellTextProps {
    text: string
}

export default function AdminTableCellText({text}: AdminTableCellTextProps) {
    return (
        <p className="min-h-8 text-nowrap overflow-x-auto flex">{text}</p>
    )
}