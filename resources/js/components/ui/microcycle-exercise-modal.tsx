import Modal from "@/layouts/app/modal";
import VideoCard from "./video-card";
import { TrainingExercise } from "@/types";

interface MicrocycleExercisesModalProps {
    exercise: TrainingExercise
    setModalToggle: React.Dispatch<React.SetStateAction<boolean>>
}

export default function MicrocycleExerciseModal({exercise,setModalToggle} : MicrocycleExercisesModalProps) {

    return (
        <Modal heading={exercise.heading} setModalToggle={setModalToggle}>
            <>
                <VideoCard src={exercise.videoUrl}/>
            </>
        </Modal>
    )
}