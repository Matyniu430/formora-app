
interface MediaContentCardProps {
    mediaChildren: React.ReactNode,
    children: React.ReactNode
}

export default function MediaContentCard({
    mediaChildren,
    children
} : MediaContentCardProps) {
    return (
        <div className="max-sm:flex max-sm:flex-col min-sm:grid min-sm:grid-cols-[1fr_1fr] justify-between gap-4">
            {mediaChildren}
            <div className="flex flex-col gap-4 min-sm:items-end">
                {children}
            </div>
        </div>
    )
}