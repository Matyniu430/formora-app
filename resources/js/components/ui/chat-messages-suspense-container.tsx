
interface ChatMessagesSuspenseContainerProps {
    children: React.ReactNode
}

export default function ChatMessagesSuspenseContainer({
    children
}: ChatMessagesSuspenseContainerProps) {
    return (
        <div className="flex flex-col gap-4 h-full items-center justify-center">
            {children}
        </div>
    )
}