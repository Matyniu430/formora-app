
interface ColumnContainerProps {
    children: React.ReactNode,
    className?: string
}

export default function ColumnContainer({ children,className }: ColumnContainerProps) {
    return (
        <div className={`flex gap-4 ${className}`}>
            {children}
        </div>
    )
}