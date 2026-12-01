
interface ContentCardHeaderProps {
    heading: string,
    index?: number
}

export default function ContentCardHeader({
    heading,
    index
} : ContentCardHeaderProps) {
    return (
        <div className="h-16 flex pl-4 bg-white rounded-t-md card-shadow items-center justify-between">
                <p className="first-letter:capitalize">{heading}</p>
                {typeof(index) === "number" ? <div className="h-full rounded-tr-md w-16 bg-card-secondary flex-col flex items-center justify-center">
                    <p className="text-white">{index + 1}</p>
                </div> : null}
            </div>
    )
}