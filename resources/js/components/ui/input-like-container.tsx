
interface InputLikeCardProps {
    heading: string,
    children: React.ReactNode
}

export default function InputLikeContainer({
    heading,
    children
}: InputLikeCardProps) {
    return (
        <div className="flex flex-col gap-2">
            <p className="card-heading">{heading}</p>
            {children}
        </div>
    )
}