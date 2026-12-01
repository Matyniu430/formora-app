import { TrainingExercise } from "@/types"
import MicrocycleCard from "./microcycle-card"
import Ping from "./ping"

interface Microcyle {
    exercises: TrainingExercise[]
}

export interface Mesocycle {
    type: string,
    isOngoing: boolean,
    heading: string
    shortDescription: string,
    mesocycleLength: string,
    microcyclesAmount: number,
    microcycles: Microcyle[],
    currentMicrocycle?: number
}

export default function MesocycleCard({
    isOngoing,
    heading,
    shortDescription,
    mesocycleLength,
    microcyclesAmount,
    microcycles,
    currentMicrocycle
}: Mesocycle) {
    return (
        <div className="card flex flex-col gap-4">
            <div className={`${isOngoing ? 'flex justify-between' : ''} items-center h-8`}>
                {isOngoing ? 
                <div className="flex gap-4 items-center">
                    <Ping/>
                    <p>Trwa!</p>
                </div> : null}
                <p className="card-heading text-right">{heading}</p>
            </div>
            <p className="font-[family-name:var(--font-agrandir)]">{shortDescription}</p>
            <p className="font-[family-name:var(--font-agrandir)]">Czas trwania mezocyklu: {mesocycleLength}</p>
            <p className="font-[family-name:var(--font-agrandir)]">Ilość mikrocykli: {microcyclesAmount}</p>
            <p className="card-heading">Mikrocykle</p>
            {microcycles.map((m, i) => (
                <MicrocycleCard
                    subHeading={heading}
                    key={`${m} ${i}`}
                    index={i}
                    exercises={m.exercises}
                />
            ))}
            {currentMicrocycle ? <p>Obecny mikrocykl: {currentMicrocycle}</p> : null}
        </div>
    )
}