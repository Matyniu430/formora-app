import Sidebar, { SidebarVariant } from "./sidebar"

interface AppLayoutProps {
    sidebarVariant: SidebarVariant,
    children: React.ReactNode
}

export default function AppLayout({sidebarVariant,children} : AppLayoutProps) {
    return (
        <>
        <div className="min-h-[100vh] w-[100vw] md:flex">
            <Sidebar variant={sidebarVariant}/>
            <div className="max-md:p-4 w-full md:py-4 md:px-8 overflow-x-hidden overflow-y-scroll">
                {children}
            </div>
        </div>
        </>
    )
}