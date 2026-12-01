
interface Client3xCardGridLayoutProps {
    children: React.ReactNode
}

export default function Client3xCardGridLayout({
    children
} : Client3xCardGridLayoutProps) {
    return (
        <div className="2xl:grid 2xl:grid-cols-[2fr_2fr_1fr] lg:gap-8 gap-4 flex flex-col">
            {children}
        </div>
    )
}