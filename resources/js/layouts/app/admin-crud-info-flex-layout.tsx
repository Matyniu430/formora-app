import CrudStatusInfoPopup from "@/components/ui/crud-status-info-popup"
import { SetCrudInfo } from "@/types"

interface AdminCrudInfoFlexLayoutProps {
    children: React.ReactNode,
    setCrudInfo: SetCrudInfo,
    crudInfo: string | undefined
}

export default function AdminCrudInfoFlexLayout({
    children,
    setCrudInfo,
    crudInfo
} : AdminCrudInfoFlexLayoutProps) {
    return (
        <div className="flex relative flex-col gap-4">
            {children}
             <CrudStatusInfoPopup setInfo={setCrudInfo} info={crudInfo} />
        </div>
    )
}