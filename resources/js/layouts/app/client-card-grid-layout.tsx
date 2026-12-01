
export default function ClientCardGridLayout({children} : {children: React.ReactNode}) {
    return (
        <div className="lg:grid lg:max-xl:grid-cols-[1fr_1fr] xl:grid-cols-[1fr_1fr_1fr] gap-4 flex flex-col">
            {children}
        </div>
    )
}