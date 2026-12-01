
export default function ClientTopBtnFlexLayout({children} : {children: React.ReactNode}) {
    return (
        <div className="flex flex-wrap gap-4">
            {children}
        </div>
    )
}