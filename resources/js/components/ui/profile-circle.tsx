import { User } from "lucide-react"

interface ProfileCircleProps {
    src: string | null,
    alt: string,
    index?: number,
    setCurrentAdvisorIndex?: (index: number) => void
}

export default function ProfileCircle({ src, alt, index, setCurrentAdvisorIndex }: ProfileCircleProps) {
    return (
        <div
            className="card rounded-full p-0 w-12 h-12 flex items-center overflow-hidden justify-center cursor-pointer"
            onClick={() => typeof (index) === "number" && setCurrentAdvisorIndex ? setCurrentAdvisorIndex(index) : null}
        >
            {src ? <img className="h-full w-full object-cover" src={src} alt={alt} /> : <User color="#FF3131"/>}
        </div>
    )
}