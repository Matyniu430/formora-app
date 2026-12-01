import { InfoCircleType } from "@/types"
import InfoCirclesLayout from "@/layouts/app/info-circles-layout"
import InfoCircle from "./info-circle"
import ImageCard from "./image-card"

export interface Supplement {
    name: string,
    dosage: string,
    applyTime: string,
    imgUrl: string,
    effects: string
}

export default function SupplementCard({
    name,
    dosage,
    applyTime,
    imgUrl,
    effects
}: Supplement) {
    const infoCirclesArr: InfoCircleType[] = [{
        letter: "d",
        content: `dawkowanie: ${dosage}`,
    }, {
        letter: "c",
        content: `czas stosowania: ${applyTime}`
    },
    {
        letter: "e",
        content: `efekty: ${effects}`
    }]
    return (
        <div className="card flex flex-col gap-4">
            <div className="self-center flex items-center flex-col gap-4 w-[60%]">
                <ImageCard src={imgUrl} />
                <p className="capitalize">{name}</p>
            </div>
            <InfoCirclesLayout>
                {infoCirclesArr.map((c, i) => (
                    <InfoCircle
                        key={`${c} ${i}`}
                        content={c.content}
                        letter={c.letter}
                    />
                ))}
            </InfoCirclesLayout>
        </div >
    )
}