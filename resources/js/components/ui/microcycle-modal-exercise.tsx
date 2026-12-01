import VideoCard from "./video-card";
import InfoCirclesLayout from "@/layouts/app/info-circles-layout";
import { InfoCircleType, TrainingExercise } from "@/types";
import InfoCircle from "./info-circle";
import Dropdown from "./dropdown";

interface MicrocycleModalExerciseProps {
    exercise: TrainingExercise,
    index: number
}

export default function MicrocycleModalExercise({ exercise, index }: MicrocycleModalExerciseProps) {
    const infoCircles: InfoCircleType[] = [{
        letter: "s",
        content: `ilość serii: ${exercise.sets}`
    }, {
        letter: "p",
        content: `ilość powtórzeń: ${exercise.reps}`
    }, {
        letter: "r",
        content: `skala RPE: ${exercise.rpe}`
    },
    {
        letter: "d",
        content: `długość przerw: ${exercise.breakLength}s`
    }];
    return (
        <Dropdown heading={`ćwiczenie ${index + 1}`}>
            <>
                 <p>{exercise.heading}</p>
                <VideoCard src={exercise.videoUrl}/>
                <InfoCirclesLayout>
                    {infoCircles.map((c, i) => (
                        <InfoCircle
                            key={`${c} ${i}`}
                            letter={c.letter}
                            content={c.content}
                        />
                    ))}
                </InfoCirclesLayout>
            </>
        </Dropdown>
    )
}