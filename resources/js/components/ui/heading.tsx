
interface HeadingProps {
    text: string
}

export default function Heading({text} : HeadingProps) {
    return (
        <p className="capitalize text-2xl">{text}</p>
    )
}