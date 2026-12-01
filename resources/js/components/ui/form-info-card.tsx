
interface FormInfoCardProps {
    heading: string,
    list?: string[],
    text?: string | number
}

export default function FormInfoCard({ heading, list, text }: FormInfoCardProps) {
    return (
        <div className="flex flex-col gap-2">
            <p className="card-heading">{heading}</p>
            <div className="card">
                {list ?
                    <div className="flex gap-4">
                        {list.map((l, i) => (
                            <div key={`${l} ${i}`} className="card flex justify-center items-center capitalize h-4">
                                <p>{l}</p>
                            </div>
                        ))}
                    </div> : null
                }
                {text ? <p className="first-letter:capitalize">{text}</p> : null}
            </div>
        </div>
    )
}