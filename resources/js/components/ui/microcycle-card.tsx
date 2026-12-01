import { Info } from "lucide-react"
import { useState } from "react"
import Modal from "@/layouts/app/modal"
import MicrocycleModalExercise from "./microcycle-modal-exercise"
import { TrainingExercise } from "@/types"

interface MicrocycleCardProps {
    index: number,
    exercises: TrainingExercise[],
    subHeading: string
}

export default function MicrocycleCard({ index, exercises, subHeading }: MicrocycleCardProps) {
    const [modalToggle, setModalToggle] = useState(false);

    return (
        <>
            <div className="card flex justify-between items-center cursor-pointer" onClick={() => { setModalToggle(true) }}>
                <p>Mikrocykl {index + 1}</p>
                <Info size={32} color="#FF3131" />

            </div>
            {modalToggle ? <Modal subHeading={subHeading} setModalToggle={setModalToggle} heading={`mikrocykl ${index + 1}`}>
                {exercises.map((e, i) => (
                    <MicrocycleModalExercise
                        exercise={e}
                        index={i}
                        key={`${e} ${i}`}
                    />
                ))}
            </Modal> : null}
        </>
    )
}