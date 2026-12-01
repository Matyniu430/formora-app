
export default function InfoCirclesLayout({children} : {children: React.ReactNode}) {
    return (
        <div className="flex justify-between items-center gap-4 flex-wrap">
            {children}
        </div>
    )
}