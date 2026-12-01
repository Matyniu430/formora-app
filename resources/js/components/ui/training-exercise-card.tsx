import ContentCard from "./content-card"
import { TrainingExercise, InfoCircleType } from "@/types"
import EngagedMusclesList from "./engaged-muscles-list"

export default function TrainingExerciseCard({ ...props }: TrainingExercise) {
    const infoCircles: InfoCircleType[] = [{
        letter: "s",
        content: `ilość serii: ${props.sets}`
    }, {
        letter: "p",
        content: `ilość powtórzeń: ${props.reps}`
    }, {
        letter: "r",
        content: `skala rpe: ${props.rpe}`
    }, {
        letter: "d",
        content: `długość przerw: ${props.breakLength}s`
    }];
    return (
        <ContentCard
            videoUrl={props.videoUrl}
            heading={props.heading}
            infoCirclesItems={infoCircles}
            mistakes={props.mistakes}
            index={props.index} children={<>
                <EngagedMusclesList
                    heading="główne grupy mięśniowe"
                    list={props.primaryMuscles}
                />
                <EngagedMusclesList
                    heading="mięśnie wspierające"
                    list={props.secondaryMuscles}
                />
            </>} />
    )
}
