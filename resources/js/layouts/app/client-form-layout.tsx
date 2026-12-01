
interface ClientFormLayoutProps {
    children: React.ReactNode
}

export default function ClientFormLayout({
    children
} : ClientFormLayoutProps) {
    return (
        <div className="w-full flex relative flex-col gap-8 min-h-[100vh] py-16 min-lg:py-32 flex items-center justify-center">
            {children}
        </div>
    )
}