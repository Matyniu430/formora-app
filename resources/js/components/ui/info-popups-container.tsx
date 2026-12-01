
interface InfoPopupsContainerProps {
    children: React.ReactNode
}

export default function InfoPopupsContainer({
    children
} : InfoPopupsContainerProps) {
    return (
        <div className="absolute top-0 z-[201] right-0 text-white max-w-72 flex flex-col gap-4">
            {children}
        </div>
    )
}